import { MessageSquare } from 'lucide-react'
import { EmptyState } from '@/components/common'

/** @deprecated Use ChatView — kept for reference */
export function ChatPlaceholder() {
  return (
    <EmptyState
      icon={MessageSquare}
      title="Chat coming soon"
      description="Conversational assistance will appear here once an AI provider is connected."
    />
  )
}
