import { create } from 'zustand'

// ─── Types ─────────────────────────────────────────────────────────────

export interface AppSettings {
  // Appearance
  theme: 'system' | 'light' | 'dark'
  accentColor: string

  // Connection
  hermesUrl: string
  hermesApiKey: string
  hermesConnected: boolean
  hermesLatency: number | null

  // Briefing
  briefingTime: string          // "HH:MM"
  briefingDays: string          // "weekdays" | "daily" | "manual"
  quietHoursStart: string       // "HH:MM"
  quietHoursEnd: string         // "HH:MM"
  briefingNotify: boolean

  // Reminders
  remindersEnabled: boolean
  reminderSound: string
  snoozeDuration: number        // minutes

  // Data
  chatMessageCount: number
  taskCount: number
}

interface SettingsStore {
  settings: AppSettings
  loading: boolean
  checkingConnection: boolean

  // Actions
  fetch: () => Promise<void>
  update: (patch: Partial<AppSettings>) => Promise<void>
  checkHermesConnection: () => Promise<void>
  exportTasks: () => Promise<void>
  clearChat: () => Promise<void>
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  accentColor: 'pepper',
  hermesUrl: 'http://localhost:3000',
  hermesApiKey: '',
  hermesConnected: false,
  hermesLatency: null,
  briefingTime: '08:30',
  briefingDays: 'weekdays',
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  briefingNotify: true,
  remindersEnabled: true,
  reminderSound: 'default',
  snoozeDuration: 5,
  chatMessageCount: 0,
  taskCount: 0,
}

// ─── Store ─────────────────────────────────────────────────────────────

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loading: false,
  checkingConnection: false,

  fetch: async () => {
    set({ loading: true })
    try {
      // Fetch from main process
      const theme = await window.pepperflow.system.getTheme()
      const status = await window.pepperflow.system.hermesStatus()

      set((state) => ({
        settings: {
          ...state.settings,
          theme: theme.theme || 'system',
          hermesConnected: status.connected,
          hermesLatency: status.latency || null,
        },
        loading: false,
      }))
    } catch (e) {
      set({ loading: false })
    }
  },

  update: async (patch) => {
    set((state) => ({
      settings: { ...state.settings, ...patch },
    }))

    // Sync theme to main process
    if (patch.theme) {
      await window.pepperflow.system.setTheme(patch.theme)
    }
  },

  checkHermesConnection: async () => {
    set({ checkingConnection: true })
    try {
      const status = await window.pepperflow.system.hermesStatus()
      set((state) => ({
        settings: {
          ...state.settings,
          hermesConnected: status.connected,
          hermesLatency: status.latency || null,
        },
        checkingConnection: false,
      }))
    } catch {
      set((state) => ({
        settings: { ...state.settings, hermesConnected: false, hermesLatency: null },
        checkingConnection: false,
      }))
    }
  },

  exportTasks: async () => {
    // TODO: IPC call to trigger JSON export dialog
    console.log('TODO: Export tasks')
  },

  clearChat: async () => {
    await window.pepperflow.chat.clear()
    set((state) => ({
      settings: { ...state.settings, chatMessageCount: 0 },
    }))
  },
}))
