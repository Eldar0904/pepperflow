import { useEffect, useState } from 'react'
import { Trash2, MoreHorizontal } from 'lucide-react'
import { MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui'
import { EmptyState } from '@/components/common'
import { Header } from '@/components/layout'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { VoiceRecorder } from './VoiceRecorder'
import { ConfirmDialog } from './ConfirmDialog'
import { useChatStore, initChatStreamListener, cleanupChatStreamListener } from './use-chat'

/**
 * Top-level Chat feature view.
 * Manages voice recording state and clear confirmation.
 */
export function ChatView() {
  const { messages, fetchHistory, clearChat, sendMessage } = useChatStore()
  const [voiceActive, setVoiceActive] = useState(false)
  const [clearDialogOpen, setClearDialogOpen] = useState(false)

  // Initialize: fetch history + set up stream listener
  useEffect(() => {
    fetchHistory()
    initChatStreamListener()
    return () => cleanupChatStreamListener()
  }, [])

  // Keyboard shortcut: Ctrl+/ to focus chat
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault()
        // Focus handled by ChatInput autofocus
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleVoiceTranscript = (text: string) => {
    setVoiceActive(false)
    if (text.trim()) {
      sendMessage(text)
    }
  }

  const handleClear = async () => {
    await clearChat()
    setClearDialogOpen(false)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      {isEmpty ? (
        <div className="flex-1">
          <EmptyState
            icon={MessageSquare}
            title="Start a conversation"
            description="Talk to your assistant — ask questions, create tasks, or get help planning your day."
          />
        </div>
      ) : (
        <MessageList />
      )}

      {/* Input area */}
      {voiceActive ? (
        <VoiceRecorder
          open={voiceActive}
          onTranscript={handleVoiceTranscript}
          onCancel={() => setVoiceActive(false)}
        />
      ) : (
        <ChatInput
          onVoiceStart={() => setVoiceActive(true)}
        />
      )}

      {/* Clear confirmation dialog */}
      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear chat history?"
        description="This will remove all messages and start a fresh session with Hermes. This cannot be undone."
        confirmLabel="Clear"
        variant="danger"
        onConfirm={handleClear}
        onCancel={() => setClearDialogOpen(false)}
      />
    </div>
  )
}
