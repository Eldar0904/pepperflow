import { app, dialog, ipcMain, nativeTheme, shell } from 'electron'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs'
import { join } from 'path'
import {
  AppSettingsSchema,
  DEFAULT_APP_SETTINGS,
  UpdateAppSettingsSchema,
  type AppSettings,
} from '@shared/schemas/settings.schema'

function dataDir() {
  const directory = join(app.getPath('userData'), 'data')
  mkdirSync(directory, { recursive: true })
  return directory
}

function settingsFile() {
  return join(dataDir(), 'settings.json')
}

function readSettings(): AppSettings {
  try {
    if (!existsSync(settingsFile())) return DEFAULT_APP_SETTINGS
    const parsed = JSON.parse(readFileSync(settingsFile(), 'utf-8'))
    return AppSettingsSchema.parse(parsed)
  } catch (error) {
    console.error('[settings.ipc] Invalid settings file, using defaults:', error)
    return DEFAULT_APP_SETTINGS
  }
}

function writeSettings(settings: AppSettings) {
  const target = settingsFile()
  const temporary = `${target}.tmp`
  writeFileSync(temporary, JSON.stringify(settings, null, 2))
  renameSync(temporary, target)
}

function applyTheme(theme: AppSettings['theme']) {
  nativeTheme.themeSource = theme
}

export function registerSettingsHandlers() {
  applyTheme(readSettings().theme)

  ipcMain.handle('settings:get', async () => readSettings())

  ipcMain.handle('settings:update', async (_event, patch: unknown) => {
    const validatedPatch = UpdateAppSettingsSchema.parse(patch)
    const settings = AppSettingsSchema.parse({ ...readSettings(), ...validatedPatch })
    writeSettings(settings)
    applyTheme(settings.theme)
    return settings
  })

  ipcMain.handle('data:path', async () => dataDir())

  ipcMain.handle('data:open-folder', async () => {
    const error = await shell.openPath(dataDir())
    if (error) throw new Error(error)
    return true
  })

  ipcMain.handle('data:export-tasks', async () => {
    const tasksFile = join(dataDir(), 'tasks.json')
    const result = await dialog.showSaveDialog({
      title: 'Export Pepperflow tasks',
      defaultPath: `pepperflow-tasks-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    })

    if (result.canceled || !result.filePath) return false

    const tasks = existsSync(tasksFile)
      ? JSON.parse(readFileSync(tasksFile, 'utf-8'))
      : []
    writeFileSync(result.filePath, JSON.stringify(tasks, null, 2))
    return true
  })
}
