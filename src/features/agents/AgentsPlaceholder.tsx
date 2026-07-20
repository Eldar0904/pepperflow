import { Bot } from 'lucide-react'
import { EmptyState } from '@/components/common'

/**
 * Placeholder for Phase 3.5 — Agent Manager.
 * Replace with AgentManager once agent registry is wired.
 */
export function AgentsPlaceholder() {
  return (
    <EmptyState
      icon={Bot}
      title="No agents configured"
      description="Add specialized agents to enhance your daily briefings with different perspectives."
      action={{
        label: '+ Create Agent',
        onClick: () => console.log('TODO: open agent editor'),
      }}
    />
  )
}
