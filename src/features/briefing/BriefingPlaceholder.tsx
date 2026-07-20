import { Sun } from 'lucide-react'
import { EmptyState } from '@/components/common'

/** @deprecated Use BriefingView — kept for reference */
export function BriefingPlaceholder() {
  return (
    <EmptyState
      icon={Sun}
      title="Briefings coming soon"
      description="Multi-agent daily briefings will generate here once an AI provider is connected."
    />
  )
}
