import { Settings } from 'lucide-react'
import { EmptyState } from '@/components/common'

/** @deprecated Use SettingsView — kept for reference */
export function SettingsPlaceholder() {
  return (
    <EmptyState
      icon={Settings}
      title="Settings"
      description="Configure appearance and local preferences. AI provider options are coming soon."
    />
  )
}
