import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui'
import { Header } from '@/components/layout'
import { TaskList } from './TaskList'
import { TaskFilters } from './TaskFilters'
import { TaskForm, type TaskFormData } from './TaskForm'
import { TaskDetailPanel } from './TaskDetailPanel'
import { useTaskStore } from './use-tasks'
import type { Task } from '@shared/schemas/task.schema'

/**
 * Top-level Tasks feature view.
 * Manages the create/edit modal and detail panel state.
 */
export function TaskView() {
  const { tasks, selectedTaskId, selectTask, createTask, updateTask } = useTaskStore()
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Keyboard shortcut: 'n' to create new task
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Don't trigger if typing in an input
        const tag = (e.target as HTMLElement)?.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
        e.preventDefault()
        setFormOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleCreate = async (data: TaskFormData) => {
    await createTask(data)
  }

  const handleEdit = async (data: TaskFormData) => {
    if (editingTask) {
      await updateTask(editingTask.id, data)
      setEditingTask(null)
    }
  }

  const handleTaskClick = (id: string) => {
    selectTask(id)
  }

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null

  return (
    <div className="flex flex-col h-full">
      {/* Filter bar */}
      <TaskFilters />

      {/* Task list (scrollable) */}
      <div className="flex-1 overflow-y-auto">
        <TaskList onTaskClick={handleTaskClick} />
      </div>

      {/* Floating create button (mobile-friendly) */}
      <div className="absolute bottom-10 right-6">
        <Button
          size="lg"
          onClick={() => setFormOpen(true)}
          className="rounded-full w-12 h-12 shadow-elevation-2"
        >
          <Plus size={20} />
        </Button>
      </div>

      {/* Create form modal */}
      <TaskForm
        open={formOpen}
        task={null}
        onClose={() => setFormOpen(false)}
        onSave={handleCreate}
      />

      {/* Edit form modal */}
      <TaskForm
        open={!!editingTask}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={handleEdit}
      />

      {/* Detail panel (slide-over) */}
      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          onClose={() => selectTask(null)}
          onEdit={(task) => {
            selectTask(null)
            setEditingTask(task)
          }}
        />
      )}
    </div>
  )
}
