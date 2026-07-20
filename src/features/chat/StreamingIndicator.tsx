import { Bot } from 'lucide-react'

interface StreamingIndicatorProps {
  content: string
}

/**
 * Shows while the assistant is responding.
 * - If no content yet: three-dot pulse animation
 * - If content streaming: renders partial response with blinking cursor
 */
export function StreamingIndicator({ content }: StreamingIndicatorProps) {
  return (
    <div className="flex gap-2.5 mr-auto max-w-[85%] animate-fade-in">
      {/* Avatar */}
      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-surface-sunken">
        <Bot size={14} className="text-foreground-muted" />
      </div>

      {/* Content */}
      <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-md bg-surface-raised border border-border text-body leading-relaxed">
        {content ? (
          <span>
            {content}
            <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 animate-pulse align-text-bottom" />
          </span>
        ) : (
          <ThreeDots />
        )}
      </div>
    </div>
  )
}

function ThreeDots() {
  return (
    <div className="flex items-center gap-1 py-1 px-1">
      <span className="w-1.5 h-1.5 rounded-full bg-foreground-muted animate-bounce [animation-delay:0ms]" />
      <span className="w-1.5 h-1.5 rounded-full bg-foreground-muted animate-bounce [animation-delay:150ms]" />
      <span className="w-1.5 h-1.5 rounded-full bg-foreground-muted animate-bounce [animation-delay:300ms]" />
    </div>
  )
}
