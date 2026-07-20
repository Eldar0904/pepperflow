import { Clock, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

interface DueDateBadgeProps {
  date: string | null
  className?: string
}

function getDueStatus(date: string): 'overdue' | 'today' | 'soon' | 'normal' {
  const now = new Date()
  const due = new Date(date)
  const diff = due.getTime() - now.getTime()
  const days = diff / (1000 * 60 * 60 * 24)

  if (days < 0) return 'overdue'
  if (days < 1) return 'today'
  if (days < 3) return 'soon'
  return 'normal'
}

function formatDueDate(date: string): string {
  const due = new Date(date)
  const now = new Date()
  const diff = due.getTime() - now.getTime()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))

  if (days < -1) return `${Math.abs(days)}d overdue`
  if (days === -1) return 'Yesterday'
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  if (days <= 7) return `${days}d`

  return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const statusStyles = {
  overdue: 'text-red-500',
  today: 'text-orange-500',
  soon: 'text-amber-500',
  normal: 'text-foreground-muted',
}

export function DueDateBadge({ date, className }: DueDateBadgeProps) {
  if (!date) return null

  const status = getDueStatus(date)
  const Icon = status === 'overdue' ? AlertCircle : Clock

  return (
    <div className={cn('flex items-center gap-1', statusStyles[status], className)}>
      <Icon size={12} />
      <span className="text-caption">{formatDueDate(date)}</span>
    </div>
  )
}
