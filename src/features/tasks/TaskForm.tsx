import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import type { Task, TaskPriority, Recurrence } from '@shared/schemas/task.schema'

interface TaskFormProps {
  task?: Task | null             // null = create mode, Task = edit mode
  open: boolean
  onClose: () => void
  onSave: (data: TaskFormData) => void
}

export interface TaskFormData {
  title: string
  notes: string
  priority: TaskPriority
  dueDate: string | null
  reminderAt: string | null
  recurrence: Recurrence
}

const priorities: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'bg-gray-400' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-500' },
  { value: 'high', label: 'High', color: 'bg-orange-500' },
  { value: 'critical', label: 'Critical', color: 'bg-red-500' },
]

const recurrenceOptions: { value: Recurrence; label: string }[] = [
  { value: 'none', label: 'No repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

export function TaskForm({ task, open, onClose, onSave }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [reminderAt, setReminderAt] = useState('')
  const [recurrence, setRecurrence] = useState<Recurrence>('none')

  // Populate form when editing
  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setNotes(task.notes)
      setPriority(task.priority)
      setDueDate(task.dueDate ? task.dueDate.slice(0, 16) : '')
      setReminderAt(task.reminderAt ? task.reminderAt.slice(0, 16) : '')
      setRecurrence(task.recurrence)
    } else {
      setTitle('')
      setNotes('')
      setPriority('medium')
      setDueDate('')
      setReminderAt('')
      setRecurrence('none')
    }
  }, [task, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSave({
      title: title.trim(),
      notes: notes.trim(),
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      reminderAt: reminderAt ? new Date(reminderAt).toISOString() : null,
      recurrence,
    })
    onClose()
  }

  // Handle Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Modal */}
      <form
        onSubmit={handleSubmit}
        className="relative bg-surface-raised border border-border rounded-xl shadow-elevation-2 w-full max-w-md mx-4 p-6 animate-slide-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-heading-md">{task ? 'Edit Task' : 'New Task'}</h2>
          <button type="button" onClick={onClose} className="text-foreground-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        {/* Title */}
        <div className="space-y-4">
          <div>
            <label className="text-caption text-foreground-muted block mb-1">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              autoFocus
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-caption text-foreground-muted block mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional details..."
              rows={3}
              className="flex w-full rounded border border-border bg-surface px-3 py-2 text-body placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-border-focus resize-none transition-colors"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="text-caption text-foreground-muted block mb-1.5">Priority</label>
            <div className="flex gap-2">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-caption border transition-colors ${
                    priority === p.value
                      ? 'border-accent bg-accent/5 text-foreground'
                      : 'border-border text-foreground-muted hover:border-foreground/30'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${p.color}`} />
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date + Reminder row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-caption text-foreground-muted block mb-1">Due Date</label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="flex h-9 w-full rounded border border-border bg-surface px-3 py-1 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
              />
            </div>
            <div>
              <label className="text-caption text-foreground-muted block mb-1">Reminder</label>
              <input
                type="datetime-local"
                value={reminderAt}
                onChange={(e) => setReminderAt(e.target.value)}
                className="flex h-9 w-full rounded border border-border bg-surface px-3 py-1 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
              />
            </div>
          </div>

          {/* Recurrence */}
          <div>
            <label className="text-caption text-foreground-muted block mb-1">Repeat</label>
            <select
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as Recurrence)}
              className="flex h-9 w-full rounded border border-border bg-surface px-3 py-1 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
            >
              {recurrenceOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 mt-6">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!title.trim()}>
            {task ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </div>
  )
}
