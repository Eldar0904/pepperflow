import { create } from 'zustand'

// ─── Types ─────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  // Optional metadata for task actions performed by assistant
  taskAction?: {
    type: 'created' | 'completed' | 'updated'
    taskId: string
    taskTitle: string
  }
}

type ChatStatus = 'idle' | 'sending' | 'streaming' | 'error'

interface ChatStore {
  messages: ChatMessage[]
  status: ChatStatus
  streamBuffer: string
  error: string | null

  // Actions
  fetchHistory: () => Promise<void>
  sendMessage: (text: string) => Promise<void>
  clearChat: () => Promise<void>
  appendStreamChunk: (chunk: string) => void
  finalizeStream: () => void
}

// ─── Store ─────────────────────────────────────────────────────────────

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  status: 'idle',
  streamBuffer: '',
  error: null,

  fetchHistory: async () => {
    try {
      const history = await window.pepperflow.chat.getHistory()
      set({ messages: history || [] })
    } catch (e) {
      console.error('[ChatStore] fetchHistory failed:', e)
    }
  },

  sendMessage: async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }

    set((state) => ({
      messages: [...state.messages, userMsg],
      status: 'sending',
      streamBuffer: '',
      error: null,
    }))

    try {
      // The IPC call triggers streaming — chunks arrive via onStream listener
      await window.pepperflow.chat.send(text)
      // After send resolves, finalize if stream hasn't already
      const { status } = get()
      if (status === 'sending') {
        // No streaming happened — response came as single chunk
        get().finalizeStream()
      }
    } catch (e: any) {
      set({ status: 'error', error: e.message || 'Failed to send message' })
    }
  },

  clearChat: async () => {
    await window.pepperflow.chat.clear()
    set({ messages: [], status: 'idle', streamBuffer: '', error: null })
  },

  appendStreamChunk: (chunk: string) => {
    set((state) => ({
      status: 'streaming',
      streamBuffer: state.streamBuffer + chunk,
    }))
  },

  finalizeStream: () => {
    const { streamBuffer } = get()
    if (!streamBuffer) {
      set({ status: 'idle' })
      return
    }

    const assistantMsg: ChatMessage = {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: streamBuffer,
      timestamp: new Date().toISOString(),
    }

    set((state) => ({
      messages: [...state.messages, assistantMsg],
      streamBuffer: '',
      status: 'idle',
    }))
  },
}))

// ─── Stream Listener Setup ─────────────────────────────────────────────

let streamCleanup: (() => void) | null = null

/**
 * Call once at app mount to subscribe to streaming chunks from main process.
 */
export function initChatStreamListener() {
  if (streamCleanup) streamCleanup()

  streamCleanup = window.pepperflow.chat.onStream((chunk: string) => {
    if (chunk === '[DONE]') {
      useChatStore.getState().finalizeStream()
    } else {
      useChatStore.getState().appendStreamChunk(chunk)
    }
  })
}

export function cleanupChatStreamListener() {
  if (streamCleanup) {
    streamCleanup()
    streamCleanup = null
  }
}
