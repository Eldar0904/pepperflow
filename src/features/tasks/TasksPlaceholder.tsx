import { CheckSquare, Plus } from 'lucide-react'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/ui'

/**
 * Placeholder for Phase 2 — Task Management.
 * Replace with TaskList once task IPC is wired.
 */
export function TasksPlaceholder() {
  return (
    <EmptyState
      icon={CheckSquare}
      title="No tasks yet"
      description="What's on your plate? Create your first task to get started."
      action={{
        label: '+ Create Task',
        onClick: () => console.log('TODO: open task form'),
      }}
    />
  )
}
