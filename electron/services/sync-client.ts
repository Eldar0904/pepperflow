/**
 * Sync Client for Pineapple Desktop
 *
 * Responsibilities:
 * - Push local changes to sync server on every write
 * - Pull remote changes on startup + periodically
 * - Listen for WebSocket push notifications from other devices
 * - Queue changes when offline, flush when back online
 */

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { createServer } from 'http'
import { app, BrowserWindow, shell } from 'electron'
import WebSocket from 'ws'

// ─── Config ────────────────────────────────────────────────────────────

const DATA_DIR = join(app.getPath('userData'), 'data')
const SYNC_META_FILE = join(DATA_DIR, 'sync-meta.json')
const TASKS_FILE = join(DATA_DIR, 'tasks.json')
const AGENTS_FILE = join(DATA_DIR, 'agents.json')
const BRIEFINGS_FILE = join(DATA_DIR, 'briefings.json')

let serverUrl = 'http://127.0.0.1:4000'
let authToken: string | null = null
let ws: WebSocket | null = null
let syncInterval: NodeJS.Timeout | null = null
let pushQueue: any[] = []
let wsReconnectTimer: NodeJS.Timeout | null = null
let wsShouldReconnect = false

// ─── Meta Persistence ──────────────────────────────────────────────────

interface SyncMeta {
  lastSync: string | null
  authToken: string | null
  email: string | null
  deviceId: string
  serverUrl: string
}

function loadMeta(): SyncMeta {
  try {
    if (existsSync(SYNC_META_FILE)) {
      const parsed = JSON.parse(readFileSync(SYNC_META_FILE, 'utf-8'))
      return {
        lastSync: parsed.lastSync ?? null,
        authToken: parsed.authToken ?? null,
        email: parsed.email ?? null,
        deviceId: parsed.deviceId ?? 'desktop-' + Math.random().toString(36).slice(2, 10),
        serverUrl: parsed.serverUrl ?? 'http://127.0.0.1:4000',
      }
    }
  } catch {}
  return {
    lastSync: null,
    authToken: null,
    email: null,
    deviceId: 'desktop-' + Math.random().toString(36).slice(2, 10),
    serverUrl: 'http://127.0.0.1:4000',
  }
}

function saveMeta(meta: SyncMeta) {
  writeFileSync(SYNC_META_FILE, JSON.stringify(meta, null, 2))
}

// ─── File Helpers ──────────────────────────────────────────────────────

function loadJSON(path: string): any[] {
  try {
    if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf-8'))
  } catch {}
  return []
}

function saveJSON(path: string, data: any[]) {
  writeFileSync(path, JSON.stringify(data, null, 2))
}

// ─── Auth ──────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<boolean> {
  try {
    const res = await fetch(`${serverUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) return false

    const data = await res.json()
    authToken = data.token

    const meta = loadMeta()
    meta.authToken = data.token
    meta.email = data.user?.email ?? email
    saveMeta(meta)

    startSyncSession()
    return true
  } catch {
    return false
  }
}

export async function register(email: string, password: string, displayName?: string): Promise<boolean> {
  try {
    const res = await fetch(`${serverUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, displayName }),
    })
    if (!res.ok) return false

    const data = await res.json()
    authToken = data.token

    const meta = loadMeta()
    meta.authToken = data.token
    meta.email = data.user?.email ?? email
    saveMeta(meta)

    startSyncSession()
    return true
  } catch {
    return false
  }
}

export function isAuthenticated(): boolean {
  return !!authToken
}

export function getSyncStatus() {
  const meta = loadMeta()
  return {
    authenticated: !!authToken,
    email: meta.email,
    serverUrl: meta.serverUrl || serverUrl,
    lastSync: meta.lastSync,
  }
}

export function logout() {
  authToken = null
  if (syncInterval) {
    clearInterval(syncInterval)
    syncInterval = null
  }
  disconnectWebSocket()
  const meta = loadMeta()
  meta.authToken = null
  meta.email = null
  meta.lastSync = null
  saveMeta(meta)
}

/**
 * Google OAuth via system browser + local loopback callback.
 * Requires GOOGLE_CLIENT_ID/SECRET on the sync server.
 */
export async function loginWithGoogle(): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      resolve(ok)
    }

    const server = createServer((req, res) => {
      try {
        const url = new URL(req.url || '/', 'http://127.0.0.1')
        const token = url.searchParams.get('token')
        const email = url.searchParams.get('email')

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(
          '<!doctype html><html><body style="font-family:system-ui;padding:2rem">' +
            '<h1>Signed in to Pineapple</h1><p>You can close this window and return to the app.</p>' +
            '</body></html>'
        )

        server.close()

        if (!token) {
          finish(false)
          return
        }

        authToken = token
        const meta = loadMeta()
        meta.authToken = token
        meta.email = email
        saveMeta(meta)
        startSyncSession()
        finish(true)
      } catch {
        finish(false)
      }
    })

    server.on('error', () => finish(false))

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      if (!addr || typeof addr === 'string') {
        finish(false)
        return
      }
      const redirect = `http://127.0.0.1:${addr.port}/callback`
      const startUrl = `${serverUrl}/auth/google/start?redirect_to=${encodeURIComponent(redirect)}`
      void shell.openExternal(startUrl)
    })

    setTimeout(() => {
      try {
        server.close()
      } catch {
        /* ignore */
      }
      finish(false)
    }, 5 * 60 * 1000)
  })
}

// ─── Pull ──────────────────────────────────────────────────────────────

export async function pull(): Promise<{ tasks: number; briefings: number; agents: number }> {
  if (!authToken) throw new Error('Not authenticated')

  const meta = loadMeta()
  const url = meta.lastSync
    ? `${serverUrl}/sync/pull?since=${encodeURIComponent(meta.lastSync)}`
    : `${serverUrl}/sync/pull`

  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${authToken}` },
  })

  if (!res.ok) throw new Error(`Pull failed: ${res.status}`)

  const data = await res.json()
  let tasksMerged = 0, briefingsMerged = 0, agentsMerged = 0

  // Merge tasks (last-write-wins locally too)
  if (data.tasks?.length > 0) {
    const local = loadJSON(TASKS_FILE)
    const localMap = new Map(local.map((t: any) => [t.id, t]))

    for (const remote of data.tasks) {
      const existing = localMap.get(remote.id)
      if (!existing || remote.updated_at > (existing.updatedAt || existing.updated_at)) {
        // Remote is newer — apply
        localMap.set(remote.id, {
          id: remote.id,
          title: remote.title,
          notes: remote.notes,
          priority: remote.priority,
          status: remote.status,
          dueDate: remote.due_date,
          reminderAt: remote.reminder_at,
          recurrence: remote.recurrence,
          createdAt: remote.created_at,
          completedAt: remote.completed_at,
          updatedAt: remote.updated_at,
          syncVersion: remote.sync_version,
        })
        tasksMerged++
      }
    }
    saveJSON(TASKS_FILE, Array.from(localMap.values()))
  }

  // Merge briefings
  if (data.briefings?.length > 0) {
    const local = loadJSON(BRIEFINGS_FILE)
    const localMap = new Map(local.map((b: any) => [b.id, b]))

    for (const remote of data.briefings) {
      localMap.set(remote.id, {
        id: remote.id,
        date: remote.date,
        sections: remote.sections,
        composedSummary: remote.composed_summary,
        generatedAt: remote.generated_at,
      })
      briefingsMerged++
    }
    saveJSON(BRIEFINGS_FILE, Array.from(localMap.values()))
  }

  // Merge agents
  if (data.agents?.length > 0) {
    const local = loadJSON(AGENTS_FILE)
    const localMap = new Map(local.map((a: any) => [a.id, a]))

    for (const remote of data.agents) {
      const existing = localMap.get(remote.id)
      if (!existing || remote.updated_at > (existing.updatedAt || existing.updated_at)) {
        localMap.set(remote.id, {
          id: remote.id,
          name: remote.name,
          role: remote.role,
          avatar: remote.avatar,
          systemPrompt: remote.system_prompt,
          skills: remote.skills,
          briefingWeight: remote.briefing_weight,
          active: !!remote.active,
          schedule: remote.schedule,
          readOnly: !!(remote.read_only ?? remote.readOnly),
          createdAt: remote.created_at,
          updatedAt: remote.updated_at,
        })
        agentsMerged++
      }
    }
    saveJSON(AGENTS_FILE, Array.from(localMap.values()))
  }

  // Update last sync time
  meta.lastSync = data.serverTime
  saveMeta(meta)

  return { tasks: tasksMerged, briefings: briefingsMerged, agents: agentsMerged }
}

// ─── Push ──────────────────────────────────────────────────────────────

export async function push(): Promise<number> {
  if (!authToken) throw new Error('Not authenticated')
  if (pushQueue.length === 0) return 0

  const payload = { tasks: [] as any[], briefings: [] as any[], agents: [] as any[] }

  for (const item of pushQueue) {
    if (item._type === 'task') {
      const { _type, ...task } = item
      payload.tasks.push(task)
    } else if (item._type === 'briefing') {
      const { _type, ...briefing } = item
      payload.briefings.push(briefing)
    } else if (item._type === 'agent') {
      const { _type, ...agent } = item
      payload.agents.push(agent)
    }
  }

  const meta = loadMeta()

  const res = await fetch(`${serverUrl}/sync/push`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
      'X-Device-Id': meta.deviceId,
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) throw new Error(`Push failed: ${res.status}`)

  const result = await res.json()
  const pushed = pushQueue.length
  pushQueue = []

  // Update sync time
  meta.lastSync = result.serverTime
  saveMeta(meta)

  return pushed
}

// ─── Queue for Push ────────────────────────────────────────────────────

export function queueTaskChange(task: any) {
  const meta = loadMeta()
  pushQueue.push({
    _type: 'task',
    ...task,
    deviceId: meta.deviceId,
    updatedAt: task.updatedAt || new Date().toISOString(),
    syncVersion: (task.syncVersion || 0) + 1,
  })
  tryPush()
}

export function queueAgentChange(agent: any) {
  const meta = loadMeta()
  pushQueue.push({
    _type: 'agent',
    ...agent,
    deviceId: meta.deviceId,
    updatedAt: agent.updatedAt || new Date().toISOString(),
  })
  tryPush()
}

export function queueBriefingChange(briefing: any) {
  const meta = loadMeta()
  pushQueue.push({
    _type: 'briefing',
    ...briefing,
    deviceId: meta.deviceId,
  })
  tryPush()
}

/**
 * Enqueue current local entities so offline/seeded data reaches the server.
 * Safe with LWW: pull runs first in startSyncSession, then this push.
 */
function enqueueLocalSnapshot() {
  const meta = loadMeta()

  for (const task of loadJSON(TASKS_FILE)) {
    pushQueue.push({
      _type: 'task',
      ...task,
      deviceId: meta.deviceId,
      updatedAt: task.updatedAt || task.createdAt || new Date().toISOString(),
      syncVersion: (task.syncVersion || 0) + 1,
    })
  }

  for (const agent of loadJSON(AGENTS_FILE)) {
    pushQueue.push({
      _type: 'agent',
      ...agent,
      deviceId: meta.deviceId,
      updatedAt: agent.updatedAt || agent.createdAt || new Date().toISOString(),
    })
  }

  for (const briefing of loadJSON(BRIEFINGS_FILE)) {
    pushQueue.push({
      _type: 'briefing',
      ...briefing,
      deviceId: meta.deviceId,
    })
  }

  if (pushQueue.length > 0) tryPush()
}

// Debounced push (don't hammer server on rapid edits)
let pushTimeout: NodeJS.Timeout | null = null
function tryPush() {
  if (pushTimeout) clearTimeout(pushTimeout)
  pushTimeout = setTimeout(async () => {
    try {
      await push()
    } catch (e) {
      console.warn('[sync] Push failed, will retry:', e)
    }
  }, 2000) // 2s debounce
}

// ─── WebSocket (real-time) ─────────────────────────────────────────────

function connectWebSocket() {
  if (!authToken || ws) return

  wsShouldReconnect = true
  const wsUrl = serverUrl.replace(/^http/, 'ws') + '/sync/live?token=' + authToken

  try {
    ws = new WebSocket(wsUrl)
  } catch (err) {
    console.warn('[sync] WebSocket create failed:', err)
    scheduleReconnect()
    return
  }

  ws.on('open', () => {
    console.log('[sync] WebSocket connected')
  })

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(String(raw))
      if (data.type === 'sync_update') {
        console.log('[sync] Remote update detected, pulling...')
        pull()
          .then((result) => {
            const win = BrowserWindow.getAllWindows()[0]
            win?.webContents.send('sync:updated', result)
          })
          .catch(console.error)
      }
    } catch {
      /* ignore malformed messages */
    }
  })

  ws.on('close', () => {
    ws = null
    scheduleReconnect()
  })

  ws.on('error', (err) => {
    console.warn('[sync] WebSocket error:', err.message)
    ws?.close()
  })
}

function scheduleReconnect() {
  if (!wsShouldReconnect || !authToken) return
  if (wsReconnectTimer) clearTimeout(wsReconnectTimer)
  wsReconnectTimer = setTimeout(() => {
    wsReconnectTimer = null
    connectWebSocket()
  }, 5000)
}

function disconnectWebSocket() {
  wsShouldReconnect = false
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  if (ws) {
    ws.removeAllListeners()
    ws.close()
    ws = null
  }
}

// ─── Lifecycle ─────────────────────────────────────────────────────────

function startSyncSession() {
  if (!authToken) return

  // Pull remote first, then push local snapshot (covers seeded agents + offline writes)
  pull()
    .then(() => {
      enqueueLocalSnapshot()
    })
    .catch((e) => {
      console.warn('[sync] Initial pull failed:', e)
      // Still try to push local data if server accepts writes later
      enqueueLocalSnapshot()
    })

  connectWebSocket()

  if (syncInterval) clearInterval(syncInterval)
  syncInterval = setInterval(async () => {
    try {
      if (pushQueue.length > 0) await push()
      await pull()
    } catch (e) {
      console.warn('[sync] Periodic sync failed:', e)
    }
  }, 60000)
}

/**
 * Initialize sync system. Call once after app.whenReady().
 */
export function initSync() {
  const meta = loadMeta()
  serverUrl = meta.serverUrl
  authToken = meta.authToken

  if (authToken) {
    startSyncSession()
  }
}

/**
 * Cleanup on app quit.
 */
export function stopSync() {
  if (syncInterval) clearInterval(syncInterval)
  disconnectWebSocket()
  // Flush any remaining queue
  if (pushQueue.length > 0 && authToken) {
    push().catch(() => {})
  }
}
