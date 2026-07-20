import { create } from 'zustand'

export interface ChatMessage {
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

type ChatStatus = 'idle' | 'sending' | 'streaming' | 'error'

interface ChatStore {
  messages: ChatMessage[]
  status: ChatStatus
  streamBuffer: string
  error: string | null
  fetchHistory: () => Promise<void>
  sendMessage: (text: string) => Promise<void>
  clearChat: () => Promise<void>
}

/**
 * Chat store placeholder — AI replies are not available yet.
 */
export const useChatStore = create<ChatStore>(() => ({
  messages: [],
  status: 'idle',
  streamBuffer: '',
  error: null,
  fetchHistory: async () => {},
  sendMessage: async () => {},
  clearChat: async () => {},
}))

export function initChatStreamListener() {}
export function cleanupChatStreamListener() {}
