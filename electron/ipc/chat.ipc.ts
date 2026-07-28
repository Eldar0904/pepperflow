import { ipcMain, BrowserWindow } from 'electron'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

const DATA_DIR = join(app.getPath('userData'), 'data')
const CHAT_FILE = join(DATA_DIR, 'chat-history.json')

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  taskAction?: {
    type: 'created' | 'completed' | 'updated'
    taskId: string
    taskTitle: string
  }
}

const MAX_MESSAGES = 200
const UNAVAILABLE_REPLY =
  'Chat is not connected to an AI provider yet. Local task management still works — AI replies will return once a provider is configured.'

function loadHistory(): ChatMessage[] {
  try {
    if (existsSync(CHAT_FILE)) {
      const data = JSON.parse(readFileSync(CHAT_FILE, 'utf-8'))
      return Array.isArray(data) ? data.slice(-MAX_MESSAGES) : []
    }
  } catch (e) {
    console.error('[chat.ipc] Failed to load history:', e)
  }
  return []
}

function saveHistory(messages: ChatMessage[]) {
  try {
    writeFileSync(CHAT_FILE, JSON.stringify(messages.slice(-MAX_MESSAGES), null, 2))
  } catch (e) {
    console.error('[chat.ipc] Failed to save history:', e)
  }
}

export function registerChatHandlers() {
  ipcMain.handle('chat:history', async () => {
    return loadHistory()
  })

  ipcMain.handle('chat:send', async (event, userMessage: string) => {
    const history = loadHistory()

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    }
    history.push(userMsg)
    saveHistory(history)

    const win = BrowserWindow.fromWebContents(event.sender)
    win?.webContents.send('chat:stream', UNAVAILABLE_REPLY)
    win?.webContents.send('chat:stream', '[DONE]')

    const assistantMsg: ChatMessage = {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: UNAVAILABLE_REPLY,
      timestamp: new Date().toISOString(),
    }
    history.push(assistantMsg)
    saveHistory(history)

    return assistantMsg
  })

  ipcMain.handle('chat:clear', async () => {
    saveHistory([])
    return true
  })
}
