import { useEffect } from 'react'
import { CheckSquare } from 'lucide-react'
import { EmptyState, LoadingPage } from '@/components/common'
import { toast } from '@/components/ui'
import { TaskCard } from './TaskCard'
import { useTaskStore, useFilteredTasks } from './use-tasks'

interface TaskListProps {
  onTaskClick: (id: string) => void
}

export function TaskList({ onTaskClick }: TaskListProps) {
  const { loading, filter, completeTask, archiveTask, restoreTask } = useTaskStore()
  const tasks = useFilteredTasks()

  useEffect(() => {
    useTaskStore.getState().fetch()
  }, [])

  if (loading) return <LoadingPage />

  if (tasks.length === 0) {
    const emptyMessages: Record<string, { title: string; description: string }> = {
      active: { title: 'All clear!', description: 'No active tasks. Enjoy the calm or add something new.' },
      completed: { title: 'No completed tasks', description: 'Complete tasks will appear here.' },
      archived: { title: 'Archive is empty', description: 'Archived tasks will appear here.' },
    }
    const msg = emptyMessages[filter] || { title: 'No tasks found', description: 'Try a different filter or create a new task.' }

    return (
      <EmptyState
        icon={CheckSquare}
        title={msg.title}
        description={msg.description}
      />
    )
  }

  // Group: active first, then completed today
  const active = tasks.filter((t) => t.status === 'active')
  const completed = tasks.filter((t) => t.status === 'completed')
  const archived = tasks.filter((t) => t.status === 'archived')

  const handleComplete = async (id: string) => {
    const task = tasks.find((t) => t.id === id)
    await completeTask(id)
    toast('success', `Task completed: "${task?.title}"`, {
      label: 'Undo',
      onClick: () => restoreTask(id),
    })
  }

  const handleArchive = async (id: string) => {
    const task = tasks.find((t) => t.id === id)
    await archiveTask(id)
    toast('info', `Task archived: "${task?.title}"`, {
      label: 'Undo',
      onClick: () => restoreTask(id),
    })
  }

  return (
    <div className="flex flex-col gap-1.5 px-5 py-3">
      {/* Active tasks */}
      {active.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onComplete={handleComplete}
          onArchive={handleArchive}
          onRestore={restoreTask}
          onClick={onTaskClick}
        />
      ))}

      {/* Completed section */}
      {completed.length > 0 && filter !== 'completed' && (
        <>
          <div className="flex items-center gap-2 mt-4 mb-1 px-1">
            <div className="h-px flex-1 bg-border" />
            <span className="text-caption text-foreground-muted">
              Completed ({completed.length})
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>
          {completed.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={handleComplete}
              onArchive={handleArchive}
              onRestore={restoreTask}
              onClick={onTaskClick}
            />
          ))}
        </>
      )}

      {/* Archived section */}
      {archived.length > 0 && filter === 'archived' && (
        archived.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onComplete={handleComplete}
            onArchive={handleArchive}
            onRestore={restoreTask}
            onClick={onTaskClick}
          />
        ))
      )}
    </div>
  )
}
