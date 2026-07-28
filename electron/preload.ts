import { contextBridge, ipcRenderer } from 'electron'

/**
 * Type-safe IPC bridge exposed to the renderer as window.pepperflow
 */
const api = {
  // ─── Tasks ───────────────────────────────────────────────────
  tasks: {
    list: (filter?: string) => ipcRenderer.invoke('tasks:list', filter),
    create: (task: any) => ipcRenderer.invoke('tasks:create', task),
    update: (id: string, patch: any) => ipcRenderer.invoke('tasks:update', id, patch),
    complete: (id: string) => ipcRenderer.invoke('tasks:complete', id),
    archive: (id: string) => ipcRenderer.invoke('tasks:archive', id),
    restore: (id: string) => ipcRenderer.invoke('tasks:restore', id),
  },

  // ─── Chat ────────────────────────────────────────────────────
  chat: {
    getHistory: () => ipcRenderer.invoke('chat:history'),
    send: (message: string) => ipcRenderer.invoke('chat:send', message),
    onStream: (cb: (chunk: string) => void) => {
      const handler = (_: any, chunk: string) => cb(chunk)
      ipcRenderer.on('chat:stream', handler)
      return () => { ipcRenderer.removeListener('chat:stream', handler) }
    },
    clear: () => ipcRenderer.invoke('chat:clear'),
  },

  // ─── Agents ──────────────────────────────────────────────────
  agents: {
    list: () => ipcRenderer.invoke('agents:list'),
    get: (id: string) => ipcRenderer.invoke('agents:get', id),
    create: (agent: any) => ipcRenderer.invoke('agents:create', agent),
    update: (id: string, patch: any) => ipcRenderer.invoke('agents:update', id, patch),
    delete: (id: string) => ipcRenderer.invoke('agents:delete', id),
    toggle: (id: string) => ipcRenderer.invoke('agents:toggle', id),
  },

  // ─── Briefing ────────────────────────────────────────────────
  briefing: {
    getToday: () => ipcRenderer.invoke('briefing:today'),
    generate: () => ipcRenderer.invoke('briefing:generate'),
    getHistory: (limit?: number) => ipcRenderer.invoke('briefing:history', limit),
  },

  // ─── Settings / Data ─────────────────────────────────────────
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (patch: any) => ipcRenderer.invoke('settings:update', patch),
  },

  data: {
    getPath: () => ipcRenderer.invoke('data:path'),
    openFolder: () => ipcRenderer.invoke('data:open-folder'),
    exportTasks: () => ipcRenderer.invoke('data:export-tasks'),
  },

  // ─── Sync ────────────────────────────────────────────────────
  sync: {
    login: (email: string, password: string) => ipcRenderer.invoke('sync:login', email, password),
    register: (email: string, password: string, displayName?: string) =>
      ipcRenderer.invoke('sync:register', email, password, displayName),
    loginGoogle: () => ipcRenderer.invoke('sync:loginGoogle'),
    logout: () => ipcRenderer.invoke('sync:logout'),
    status: () => ipcRenderer.invoke('sync:status'),
    pull: () => ipcRenderer.invoke('sync:pull'),
    push: () => ipcRenderer.invoke('sync:push'),
    onUpdate: (cb: (result: any) => void) => {
      const handler = (_: any, result: any) => cb(result)
      ipcRenderer.on('sync:updated', handler)
      return () => {
        ipcRenderer.removeListener('sync:updated', handler)
      }
    },
  },

  // ─── System ──────────────────────────────────────────────────
  system: {
    getTheme: () => ipcRenderer.invoke('system:theme'),
    setTheme: (theme: 'light' | 'dark' | 'system') =>
      ipcRenderer.invoke('system:setTheme', theme),
    aiStatus: () => ipcRenderer.invoke('system:ai-status'),
    /** @deprecated use aiStatus — Hermes removed */
    hermesStatus: () => ipcRenderer.invoke('system:ai-status'),
  },
}

contextBridge.exposeInMainWorld('pepperflow', api)

// Type export for renderer consumption
export type PepperflowAPI = typeof api
