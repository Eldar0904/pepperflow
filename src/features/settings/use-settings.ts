import { create } from 'zustand'
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type UpdateAppSettings,
} from '@shared/schemas/settings.schema'
import { useThemeStore } from '@/hooks/use-theme'

interface SettingsStore {
  settings: AppSettings
  dataPath: string
  taskCount: number
  loading: boolean

  fetch: () => Promise<void>
  update: (patch: UpdateAppSettings) => Promise<void>
  exportTasks: () => Promise<void>
  openDataFolder: () => Promise<void>
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: DEFAULT_APP_SETTINGS,
  dataPath: '',
  taskCount: 0,
  loading: false,

  fetch: async () => {
    set({ loading: true })
    try {
      const [settings, dataPath, tasks] = await Promise.all([
        window.pepperflow.settings.get(),
        window.pepperflow.data.getPath(),
        window.pepperflow.tasks.list(),
      ])

      useThemeStore.getState().setTheme(settings.theme)

      set({
        settings,
        dataPath,
        taskCount: Array.isArray(tasks) ? tasks.length : 0,
        loading: false,
      })
    } catch {
      set({ loading: false })
    }
  },

  update: async (patch) => {
    const settings = await window.pepperflow.settings.update(patch)
    if (patch.theme) {
      useThemeStore.getState().setTheme(settings.theme)
    }
    set({ settings })
  },

  exportTasks: async () => {
    await window.pepperflow.data.exportTasks()
  },

  openDataFolder: async () => {
    await window.pepperflow.data.openFolder()
  },
}))
