import { ipcMain } from 'electron'
import { randomUUID } from 'crypto'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import { queueAgentChange, isAuthenticated } from '../services/sync-client'

// ─── Store Path ────────────────────────────────────────────────────────

const DATA_DIR = join(app.getPath('userData'), 'data')
const AGENTS_FILE = join(DATA_DIR, 'agents.json')

interface AgentSkill {
  type: string
  config: Record<string, any>
}

interface AgentPersona {
  id: string
  name: string
  role: string
  avatar: string
  systemPrompt: string
  skills: AgentSkill[]
  briefingWeight: number
  active: boolean
  schedule: string
  readOnly?: boolean
  createdAt: string
  updatedAt: string
}

// ─── Persistence ───────────────────────────────────────────────────────

function loadAgents(): AgentPersona[] {
  try {
    if (existsSync(AGENTS_FILE)) {
      return JSON.parse(readFileSync(AGENTS_FILE, 'utf-8'))
    }
  } catch (e) {
    console.error('[agents.ipc] Failed to load agents:', e)
  }
  return []
}

function saveAgents(agents: AgentPersona[]) {
  try {
    writeFileSync(AGENTS_FILE, JSON.stringify(agents, null, 2))
  } catch (e) {
    console.error('[agents.ipc] Failed to save agents:', e)
  }
}

// Helper: queue for sync if authenticated
function syncAgent(agent: AgentPersona) {
  if (isAuthenticated()) {
    queueAgentChange(agent)
  }
}

// ─── Load Default Agents (first run) ───────────────────────────────────

function ensureDefaultAgents() {
  const defaultsDir = join(__dirname, '../../resources/default-agents')
  const defaultFiles = [
    'executive-assistant.json',
    'communication-triage.json',
    'prioritizer.json',
    'risk-analyst.json',
    'wellness-coach.json',
    'strategist.json',
  ]
  const agents = loadAgents()
  const existingIds = new Set(agents.map((a) => a.id))
  const existingNames = new Set(agents.map((a) => a.name.toLowerCase()))
  let changed = false

  for (const file of defaultFiles) {
    try {
      const filePath = join(defaultsDir, file)
      if (!existsSync(filePath)) continue

      const data = JSON.parse(readFileSync(filePath, 'utf-8'))
      const stableId = typeof data.id === 'string' ? data.id : null
      if (stableId && existingIds.has(stableId)) continue
      if (existingNames.has(String(data.name).toLowerCase())) continue

      const now = new Date().toISOString()
      agents.push({
        id: stableId ?? randomUUID(),
        name: data.name,
        role: data.role,
        avatar: data.avatar,
        systemPrompt: data.systemPrompt,
        skills: data.skills,
        briefingWeight: data.briefingWeight ?? 0.5,
        active: data.active ?? true,
        schedule: data.schedule ?? 'daily',
        readOnly: data.readOnly ?? false,
        createdAt: now,
        updatedAt: now,
      })
      changed = true
    } catch (e) {
      console.error(`[agents.ipc] Failed to load default: ${file}`, e)
    }
  }

  if (changed) {
    saveAgents(agents)
  }
}

// ─── Register Handlers ─────────────────────────────────────────────────

export function registerAgentHandlers() {
  // Seed defaults on first run
  ensureDefaultAgents()

  ipcMain.handle('agents:list', async () => {
    return loadAgents()
  })

  ipcMain.handle('agents:get', async (_event, id: string) => {
    const agents = loadAgents()
    return agents.find((a) => a.id === id) || null
  })

  ipcMain.handle('agents:create', async (_event, data: Partial<AgentPersona>) => {
    const agents = loadAgents()
    const now = new Date().toISOString()

    const newAgent: AgentPersona = {
      id: randomUUID(),
      name: data.name || 'Untitled Agent',
      role: data.role || '',
      avatar: data.avatar || '🤖',
      systemPrompt: data.systemPrompt || '',
      skills: data.skills || [],
      briefingWeight: data.briefingWeight ?? 0.5,
      active: data.active ?? true,
      schedule: data.schedule || 'daily',
      readOnly: false,
      createdAt: now,
      updatedAt: now,
    }

    agents.push(newAgent)
    saveAgents(agents)
    syncAgent(newAgent)
    return newAgent
  })

  ipcMain.handle('agents:update', async (_event, id: string, patch: Partial<AgentPersona>) => {
    const agents = loadAgents()
    const idx = agents.findIndex((a) => a.id === id)
    if (idx === -1) throw new Error(`Agent not found: ${id}`)
    if (agents[idx].readOnly) throw new Error('This agent is read-only and cannot be edited')

    agents[idx] = {
      ...agents[idx],
      ...patch,
      readOnly: agents[idx].readOnly ?? false,
      updatedAt: new Date().toISOString(),
    }
    saveAgents(agents)
    syncAgent(agents[idx])
    return agents[idx]
  })

  ipcMain.handle('agents:delete', async (_event, id: string) => {
    const agents = loadAgents()
    const existing = agents.find((a) => a.id === id)
    if (existing?.readOnly) throw new Error('This agent is read-only and cannot be deleted')
    // No server tombstone yet — deactivate remotely so PWA reflects removal intent
    if (existing) {
      syncAgent({
        ...existing,
        active: false,
        updatedAt: new Date().toISOString(),
      })
    }
    const filtered = agents.filter((a) => a.id !== id)
    saveAgents(filtered)
    return true
  })

  ipcMain.handle('agents:toggle', async (_event, id: string) => {
    const agents = loadAgents()
    const idx = agents.findIndex((a) => a.id === id)
    if (idx === -1) throw new Error(`Agent not found: ${id}`)

    agents[idx].active = !agents[idx].active
    agents[idx].updatedAt = new Date().toISOString()
    saveAgents(agents)
    syncAgent(agents[idx])
    return agents[idx]
  })
}
