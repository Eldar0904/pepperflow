import { MessageSquare } from 'lucide-react'
import { EmptyState } from '@/components/common'

/**
 * Chat feature — AI provider placeholder.
 */
export function ChatView() {
  return (
    <EmptyState
      icon={MessageSquare}
      title="Chat coming soon"
      description="Conversational assistance will appear here once an AI provider is connected. Local task management is available now."
    />
  )
}
