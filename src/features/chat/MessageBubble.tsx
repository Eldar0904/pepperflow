import { Bot, User } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { ChatMessage } from './use-chat'

interface MessageBubbleProps {
  message: ChatMessage
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Single chat message bubble.
 * User messages: right-aligned, accent background.
 * Assistant messages: left-aligned, surface background.
 */
export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <div
      className={cn(
        'flex gap-2.5 max-w-[85%] animate-fade-in',
        isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          'w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
          isUser ? 'bg-accent/10' : 'bg-surface-sunken'
        )}
      >
        {isUser ? (
          <User size={14} className="text-accent" />
        ) : (
          <Bot size={14} className="text-foreground-muted" />
        )}
      </div>

      {/* Bubble */}
      <div className="flex flex-col gap-0.5">
        <div
          className={cn(
            'px-3.5 py-2.5 rounded-2xl text-body leading-relaxed',
            isUser
              ? 'bg-accent text-accent-foreground rounded-tr-md'
              : 'bg-surface-raised border border-border rounded-tl-md'
          )}
        >
          {/* Render markdown-like content (basic) */}
          <MessageContent content={message.content} />
        </div>

        {/* Task action card (if assistant performed a task action) */}
        {message.taskAction && (
          <TaskActionCard action={message.taskAction} />
        )}

        {/* Timestamp */}
        <span
          className={cn(
            'text-caption text-foreground-muted mt-0.5',
            isUser ? 'text-right' : 'text-left'
          )}
        >
          {formatTime(message.timestamp)}
        </span>
      </div>
    </div>
  )
}

// ─── Sub-components ────────────────────────────────────────────────────

function MessageContent({ content }: { content: string }) {
  // Basic markdown rendering: bold, inline code, line breaks
  // For production, use a proper markdown renderer like react-markdown
  const lines = content.split('\n')

  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-2" />

        // Bold: **text**
        let rendered = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Inline code: `text`
        rendered = rendered.replace(/\`(.*?)\`/g, '<code class="px-1 py-0.5 rounded bg-surface-sunken text-body-sm font-mono">$1</code>')
        // Bullet points
        if (rendered.startsWith('• ') || rendered.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-1.5">
              <span className="text-foreground-muted">•</span>
              <span dangerouslySetInnerHTML={{ __html: rendered.slice(2) }} />
            </div>
          )
        }

        return <p key={i} dangerouslySetInnerHTML={{ __html: rendered }} />
      })}
    </div>
  )
}

function TaskActionCard({ action }: { action: NonNullable<ChatMessage['taskAction']> }) {
  const labels = {
    created: '✓ Created task',
    completed: '✓ Completed task',
    updated: '✓ Updated task',
  }

  return (
    <div className="mt-1 px-3 py-2 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 text-body-sm">
      <span className="text-green-700 dark:text-green-400 font-medium">
        {labels[action.type]}:
      </span>{' '}
      <span className="text-foreground">{action.taskTitle}</span>
    </div>
  )
}
