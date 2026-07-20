import { Sun } from 'lucide-react'
import { EmptyState } from '@/components/common'

/**
 * Daily Briefing feature — AI provider placeholder.
 */
export function BriefingView() {
  return (
    <EmptyState
      icon={Sun}
      title="Briefings coming soon"
      description="Multi-agent daily briefings will generate here once an AI provider is connected. You can still configure agents locally."
    />
  )
}
