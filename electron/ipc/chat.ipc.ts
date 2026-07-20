import { ipcMain, BrowserWindow } from 'electron'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

// ─── Store Path ────────────────────────────────────────────────────────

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

// ─── Persistence ───────────────────────────────────────────────────────

const MAX_MESSAGES = 200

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

// ─── Hermes Client ─────────────────────────────────────────────────────

const HERMES_BASE = 'http://localhost:3000'

async function sendToHermes(
  messages: ChatMessage[],
  onChunk: (chunk: string) => void
): Promise<string> {
  // Build prompt from recent history
  const prompt = messages.slice(-20).map((m) => ({
    role: m.role,
    content: m.content,
  }))

  try {
    const res = await fetch(`${HERMES_BASE}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // TODO: Add API key from settings
        // 'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        messages: prompt,
        stream: true,
      }),
    })

    if (!res.ok) {
      throw new Error(`Hermes error: ${res.status} ${res.statusText}`)
    }

    // Handle streaming response
    const reader = res.body?.getReader()
    const decoder = new TextDecoder()
    let fullContent = ''

    if (reader) {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const text = decoder.decode(value, { stream: true })
        const lines = text.split('\n')

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') continue

            try {
              const parsed = JSON.parse(data)
              const chunk = parsed.choices?.[0]?.delta?.content || ''
              if (chunk) {
                fullContent += chunk
                onChunk(chunk)
              }
            } catch {
              // Skip malformed chunks
            }
          }
        }
      }
    }

    return fullContent
  } catch (e: any) {
    // Fallback: return error as assistant message
    const fallback = `I'm having trouble connecting to Hermes. Error: ${e.message}`
    onChunk(fallback)
    return fallback
  }
}

// ─── Register Handlers ─────────────────────────────────────────────────

export function registerChatHandlers() {
  ipcMain.handle('chat:history', async () => {
    return loadHistory()
  })

  ipcMain.handle('chat:send', async (event, userMessage: string) => {
    const history = loadHistory()

    // Add user message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    }
    history.push(userMsg)
    saveHistory(history)

    // Get the sender window for streaming
    const win = BrowserWindow.fromWebContents(event.sender)

    // Send to Hermes with streaming
    const fullResponse = await sendToHermes(history, (chunk) => {
      win?.webContents.send('chat:stream', chunk)
    })

    // Signal stream complete
    win?.webContents.send('chat:stream', '[DONE]')

    // Save assistant response
    const assistantMsg: ChatMessage = {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: fullResponse,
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
