import { useState, useRef } from 'react'
import { Check, Archive, RotateCcw, Bell, Repeat, MoreHorizontal } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Card } from '@/components/ui'
import { PriorityBadge } from './PriorityBadge'
import { DueDateBadge } from './DueDateBadge'
import type { Task } from '@shared/schemas/task.schema'

interface TaskCardProps {
  task: Task
  onComplete: (id: string) => void
  onArchive: (id: string) => void
  onRestore?: (id: string) => void
  onClick: (id: string) => void
  className?: string
}

/**
 * Individual task row — supports swipe gestures and quick actions.
 */
export function TaskCard({
  task,
  onComplete,
  onArchive,
  onRestore,
  onClick,
  className,
}: TaskCardProps) {
  const [swipeX, setSwipeX] = useState(0)
  const [swiping, setSwiping] = useState(false)
  const startX = useRef(0)
  const threshold = 80

  // ─── Swipe Handlers ────────────────────────────────────────────

  const handlePointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX
    setSwiping(true)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!swiping) return
    const diff = e.clientX - startX.current
    setSwipeX(diff)
  }

  const handlePointerUp = () => {
    if (swipeX > threshold && task.status === 'active') {
      onComplete(task.id)
    } else if (swipeX < -threshold && task.status === 'active') {
      onArchive(task.id)
    }
    setSwipeX(0)
    setSwiping(false)
  }

  const isCompleted = task.status === 'completed'
  const isArchived = task.status === 'archived'

  return (
    <div
      className={cn('relative overflow-hidden rounded-lg', className)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Swipe backgrounds */}
      {swipeX > 20 && (
        <div className="absolute inset-0 bg-green-500/10 flex items-center pl-4">
          <Check size={20} className="text-green-500" />
        </div>
      )}
      {swipeX < -20 && (
        <div className="absolute inset-0 bg-amber-500/10 flex items-center justify-end pr-4">
          <Archive size={20} className="text-amber-500" />
        </div>
      )}

      {/* Card content */}
      <div
        style={{ transform: `translateX(${swipeX}px)` }}
        className={cn(
          'relative bg-surface-raised border border-border rounded-lg px-4 py-3 cursor-pointer transition-shadow hover:shadow-elevation-1',
          swiping && 'transition-none',
          isCompleted && 'opacity-60'
        )}
        onClick={() => onClick(task.id)}
      >
        <div className="flex items-start gap-3">
          {/* Complete button / status */}
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (isCompleted || isArchived) {
                onRestore?.(task.id)
              } else {
                onComplete(task.id)
              }
            }}
            className={cn(
              'mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
              isCompleted
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-border hover:border-accent'
            )}
          >
            {isCompleted && <Check size={12} />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <PriorityBadge priority={task.priority} />
              <span
                className={cn(
                  'text-body font-medium truncate',
                  isCompleted && 'line-through text-foreground-muted'
                )}
              >
                {task.title}
              </span>
            </div>

            {task.notes && (
              <p className="text-body-sm text-foreground-muted mt-0.5 truncate max-w-[300px]">
                {task.notes}
              </p>
            )}
          </div>

          {/* Right side: metadata */}
          <div className="flex items-center gap-2 shrink-0">
            {task.reminderAt && (
              <span title="Has reminder">
                <Bell size={12} className="text-foreground-muted" />
              </span>
            )}
            {task.recurrence !== 'none' && (
              <span title={task.recurrence}>
                <Repeat size={12} className="text-foreground-muted" />
              </span>
            )}
            <DueDateBadge date={task.dueDate} />
          </div>
        </div>
      </div>
    </div>
  )
}
