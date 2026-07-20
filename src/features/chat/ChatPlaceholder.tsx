import { MessageSquare } from 'lucide-react'
import { EmptyState } from '@/components/common'

/**
 * Placeholder for Phase 3 — Chat UI.
 * Replace with ChatView once chat IPC is wired.
 */
export function ChatPlaceholder() {
  return (
    <EmptyState
      icon={MessageSquare}
      title="Start a conversation"
      description="Talk to your assistant — ask questions, create tasks, or get help planning your day."
    />
  )
}
