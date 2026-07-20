import { useState, useRef, useEffect } from 'react'
import { Send, Mic } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useChatStore } from './use-chat'

interface ChatInputProps {
  onVoiceStart: () => void
  disabled?: boolean
}

/**
 * Chat input bar.
 * - Enter to send, Shift+Enter for newline
 * - Auto-grows up to 4 lines
 * - Mic button triggers voice recording
 */
export function ChatInput({ onVoiceStart, disabled = false }: ChatInputProps) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { sendMessage, status } = useChatStore()
  const isBusy = status === 'sending' || status === 'streaming'

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 96) + 'px' // max 4 lines (~96px)
  }, [text])

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || isBusy || disabled) return
    sendMessage(trimmed)
    setText('')
    // Reset height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-border bg-surface px-4 py-3">
      <div className="flex items-end gap-2 max-w-3xl mx-auto">
        {/* Voice button */}
        <button
          type="button"
          onClick={onVoiceStart}
          disabled={isBusy || disabled}
          className={cn(
            'shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors',
            'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
          title="Voice input"
        >
          <Mic size={18} />
        </button>

        {/* Text input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            disabled={isBusy || disabled}
            rows={1}
            className={cn(
              'w-full resize-none rounded-xl border border-border bg-surface-raised px-4 py-2.5 text-body',
              'placeholder:text-foreground-muted',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-border-focus',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors'
            )}
          />
        </div>

        {/* Send button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim() || isBusy || disabled}
          className={cn(
            'shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-colors',
            text.trim() && !isBusy
              ? 'bg-accent text-accent-foreground hover:bg-pepper-600'
              : 'text-foreground-muted bg-surface-raised',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
          title="Send (Enter)"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
