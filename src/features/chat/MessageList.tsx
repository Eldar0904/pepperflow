import { useRef, useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MessageBubble } from './MessageBubble'
import { StreamingIndicator } from './StreamingIndicator'
import { useChatStore } from './use-chat'

/**
 * Scrollable message list with:
 * - Auto-scroll on new messages (unless user scrolled up)
 * - "New messages" pill when scrolled up
 * - Time grouping (gap > 5min = new group)
 */
export function MessageList() {
  const { messages, status, streamBuffer } = useChatStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)

  // Auto-scroll when new messages arrive (only if user is at bottom)
  useEffect(() => {
    if (isAtBottom) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length, streamBuffer, isAtBottom])

  // Track scroll position
  const handleScroll = () => {
    const el = containerRef.current
    if (!el) return
    const threshold = 80
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold
    setIsAtBottom(atBottom)
  }

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    setIsAtBottom(true)
  }

  // Group messages by time (5+ min gap = visual separator)
  const groupedMessages = groupByTime(messages)

  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-5 py-4 space-y-1"
      >
        {groupedMessages.map((group, gi) => (
          <div key={gi}>
            {/* Time separator */}
            {group.showSeparator && (
              <div className="flex items-center justify-center py-3">
                <span className="text-caption text-foreground-muted bg-surface-sunken px-2 py-0.5 rounded-full">
                  {group.label}
                </span>
              </div>
            )}

            {/* Messages in group */}
            <div className="space-y-3">
              {group.messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </div>
          </div>
        ))}

        {/* Streaming indicator */}
        {(status === 'sending' || status === 'streaming') && (
          <StreamingIndicator content={streamBuffer} />
        )}

        {/* Scroll anchor */}
        <div ref={bottomRef} />
      </div>

      {/* "New messages" pill */}
      {!isAtBottom && (
        <button
          onClick={scrollToBottom}
          className={cn(
            'absolute bottom-4 left-1/2 -translate-x-1/2',
            'flex items-center gap-1 px-3 py-1.5 rounded-full',
            'bg-accent text-accent-foreground text-caption shadow-elevation-2',
            'hover:bg-pepper-600 transition-colors animate-slide-up'
          )}
        >
          <ChevronDown size={14} />
          New messages
        </button>
      )}
    </div>
  )
}

// ─── Helpers ───────────────────────────────────────────────────────────

interface MessageGroup {
  messages: typeof useChatStore extends { getState: () => { messages: infer M } } ? (M extends (infer U)[] ? U[] : never) : never
  showSeparator: boolean
  label: string
}

function groupByTime(messages: any[]): MessageGroup[] {
  if (messages.length === 0) return []

  const groups: MessageGroup[] = []
  let currentGroup: any[] = [messages[0]]
  const GAP_MS = 5 * 60 * 1000 // 5 minutes

  for (let i = 1; i < messages.length; i++) {
    const prev = new Date(messages[i - 1].timestamp).getTime()
    const curr = new Date(messages[i].timestamp).getTime()

    if (curr - prev > GAP_MS) {
      groups.push({
        messages: currentGroup,
        showSeparator: groups.length > 0,
        label: formatGroupLabel(messages[i].timestamp),
      })
      currentGroup = [messages[i]]
    } else {
      currentGroup.push(messages[i])
    }
  }

  // Final group
  groups.push({
    messages: currentGroup,
    showSeparator: groups.length > 0,
    label: formatGroupLabel(currentGroup[0].timestamp),
  })

  return groups
}

function formatGroupLabel(iso: string): string {
  const date = new Date(iso)
  const today = new Date()
  const isToday = date.toDateString() === today.toDateString()

  if (isToday) {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
