import { cn } from '@/lib/cn'
import type { TaskPriority } from '@shared/schemas/task.schema'

interface PriorityBadgeProps {
  priority: TaskPriority
  showLabel?: boolean
  className?: string
}

const priorityConfig: Record<TaskPriority, { color: string; label: string }> = {
  critical: { color: 'bg-red-500', label: 'Critical' },
  high: { color: 'bg-orange-500', label: 'High' },
  medium: { color: 'bg-yellow-500', label: 'Medium' },
  low: { color: 'bg-gray-400', label: 'Low' },
}

export function PriorityBadge({ priority, showLabel = false, className }: PriorityBadgeProps) {
  const { color, label } = priorityConfig[priority]

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <span className={cn('w-2 h-2 rounded-full shrink-0', color)} />
      {showLabel && (
        <span className="text-caption text-foreground-muted">{label}</span>
      )}
    </div>
  )
}
