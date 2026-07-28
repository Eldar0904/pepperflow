import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } from 'electron'
import { join } from 'path'
import { mkdirSync } from 'fs'
import { is } from '@electron-toolkit/utils'
import { registerAllIpcHandlers } from './ipc'
import { initSync, stopSync } from './services/sync-client'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 480,
    minHeight: 400,
    frame: false,          // Frameless for custom titlebar
    titleBarStyle: 'hidden',
    backgroundColor: '#ffffff',
    titleBarOverlay: {
      color: 'transparent',
      symbolColor: '#666',
      height: 48,
    },
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  })

  // Graceful show
  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  // Hide to tray instead of closing
  mainWindow.on('close', (e) => {
    if (!app.isQuitting) {
      e.preventDefault()
      mainWindow?.hide()
    }
  })

  // Load renderer
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    // Prefer IPv4 — Vite on Windows often binds ::1 only, which breaks some Chromium fetches
    const rendererUrl = process.env['ELECTRON_RENDERER_URL'].replace(
      '://localhost:',
      '://127.0.0.1:'
    )
    console.log('[window] loading renderer', rendererUrl)
    mainWindow.loadURL(rendererUrl)
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.webContents.on('did-fail-load', (_event, code, desc, url) => {
    console.error('[window] failed to load', { code, desc, url })
  })

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    console.error('[window] render process gone', details)
  })

  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow?.webContents
      .executeJavaScript(
        `({ root: document.getElementById('root')?.innerHTML?.length ?? -1, pepperflow: typeof window.pepperflow })`
      )
      .then((info) => console.log('[window] after load', info))
      .catch((err) => console.error('[window] after load check failed', err))
  })
}

function createTray() {
  // TODO: Replace with actual icon path
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Pineapple', click: () => mainWindow?.show() },
    { type: 'separator' },
    {
      label: 'Quit Pineapple',
      click: () => {
        app.isQuitting = true
        app.quit()
      },
    },
  ])

  tray.setToolTip('Pineapple')
  tray.setContextMenu(contextMenu)
  tray.on('click', () => mainWindow?.show())
}

// ─── IPC Handlers ────────────────────────────────────────────────────

ipcMain.handle('system:ai-status', async () => {
  return { connected: false, provider: null }
})

// Kept for older preload callers during transition
ipcMain.handle('system:hermes-status', async () => {
  return { connected: false, provider: null }
})

ipcMain.handle('system:theme', async () => {
  return { theme: 'system' }
})

ipcMain.handle('system:setTheme', async (_event, theme: 'light' | 'dark' | 'system') => {
  const { nativeTheme } = await import('electron')
  nativeTheme.themeSource = theme
  return { theme }
})

// ─── App Lifecycle ───────────────────────────────────────────────────

app.whenReady().then(() => {
  // Ensure data directory exists
  const dataDir = join(app.getPath('userData'), 'data')
  mkdirSync(dataDir, { recursive: true })

  registerAllIpcHandlers()

  // Initialize sync (connects to server if previously authenticated)
  initSync()

  createWindow()
  createTray()
})

app.on('window-all-closed', () => {
  // Stay running in tray on Windows
  if (process.platform !== 'win32') {
    app.quit()
  }
})

app.on('before-quit', () => {
  // Flush pending sync queue
  stopSync()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  } else {
    mainWindow?.show()
  }
})

// Extend app type for isQuitting flag
declare module 'electron' {
  interface App {
    isQuitting?: boolean
  }
}
