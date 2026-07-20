import { Sun } from 'lucide-react'
import { EmptyState } from '@/components/common'

/**
 * Placeholder for Phase 4 — Briefing View.
 * Replace with BriefingView once briefing composer is wired.
 */
export function BriefingPlaceholder() {
  return (
    <EmptyState
      icon={Sun}
      title="No briefing yet today"
      description="Your daily briefing will appear here. Generate one now or wait for the scheduled time."
      action={{
        label: 'Generate Now',
        onClick: () => console.log('TODO: trigger briefing generation'),
      }}
    />
  )
}
