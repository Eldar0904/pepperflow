import { X, Pencil, Trash2, Bell, Repeat, Calendar } from 'lucide-react'
import { Button, Badge } from '@/components/ui'
import { PriorityBadge } from './PriorityBadge'
import type { Task } from '@shared/schemas/task.schema'

interface TaskDetailPanelProps {
  task: Task
  onClose: () => void
  onEdit: (task: Task) => void
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Slide-over panel showing full task details.
 */
export function TaskDetailPanel({ task, onClose, onEdit }: TaskDetailPanelProps) {
  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      {/* Panel */}
      <aside className="relative w-full max-w-sm bg-surface border-l border-border shadow-elevation-2 flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-heading-md">Task Details</h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => onEdit(task)} title="Edit">
              <Pencil size={16} />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Title + priority */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PriorityBadge priority={task.priority} showLabel />
              <Badge variant={task.status === 'completed' ? 'success' : task.status === 'archived' ? 'default' : 'accent'}>
                {task.status}
              </Badge>
            </div>
            <h3 className="text-heading-lg mt-2">{task.title}</h3>
          </div>

          {/* Notes */}
          {task.notes && (
            <div>
              <label className="text-caption text-foreground-muted block mb-1">Notes</label>
              <p className="text-body text-foreground whitespace-pre-wrap">{task.notes}</p>
            </div>
          )}

          {/* Metadata grid */}
          <div className="space-y-3">
            <DetailRow icon={Calendar} label="Due Date" value={formatDate(task.dueDate)} />
            <DetailRow icon={Bell} label="Reminder" value={formatDate(task.reminderAt)} />
            <DetailRow icon={Repeat} label="Recurrence" value={task.recurrence === 'none' ? 'None' : task.recurrence} />
            <DetailRow icon={Calendar} label="Created" value={formatDate(task.createdAt)} />
            {task.completedAt && (
              <DetailRow icon={Calendar} label="Completed" value={formatDate(task.completedAt)} />
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}

function DetailRow({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon size={14} className="text-foreground-muted shrink-0" />
      <span className="text-body-sm text-foreground-muted w-24">{label}</span>
      <span className="text-body-sm text-foreground">{value}</span>
    </div>
  )
}
