import { create } from 'zustand'
import type { Task, TaskPriority, TaskStatus } from '@shared/schemas/task.schema'

// ─── Filter Types ──────────────────────────────────────────────────────

export type TaskFilter = 'all' | 'active' | 'completed' | 'archived' | 'high-priority' | 'due-this-week' | 'has-reminder' | 'recurring'
export type TaskSort = 'due-date' | 'priority' | 'created' | 'title'

interface TaskStore {
  tasks: Task[]
  filter: TaskFilter
  sort: TaskSort
  searchQuery: string
  loading: boolean
  selectedTaskId: string | null

  // Actions
  fetch: () => Promise<void>
  setFilter: (filter: TaskFilter) => void
  setSort: (sort: TaskSort) => void
  setSearch: (query: string) => void
  selectTask: (id: string | null) => void
  createTask: (task: Partial<Task>) => Promise<void>
  updateTask: (id: string, patch: Partial<Task>) => Promise<void>
  completeTask: (id: string) => Promise<void>
  archiveTask: (id: string) => Promise<void>
  restoreTask: (id: string) => Promise<void>
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  filter: 'active',
  sort: 'due-date',
  searchQuery: '',
  loading: false,
  selectedTaskId: null,

  fetch: async () => {
    set({ loading: true })
    try {
      const tasks = await window.pepperflow.tasks.list(get().filter)
      set({ tasks, loading: false })
    } catch (e) {
      console.error('[TaskStore] fetch failed:', e)
      set({ loading: false })
    }
  },

  setFilter: (filter) => {
    set({ filter })
    get().fetch()
  },

  setSort: (sort) => set({ sort }),
  setSearch: (searchQuery) => set({ searchQuery }),
  selectTask: (selectedTaskId) => set({ selectedTaskId }),

  createTask: async (task) => {
    await window.pepperflow.tasks.create(task)
    await get().fetch()
  },

  updateTask: async (id, patch) => {
    await window.pepperflow.tasks.update(id, patch)
    await get().fetch()
  },

  completeTask: async (id) => {
    await window.pepperflow.tasks.complete(id)
    await get().fetch()
  },

  archiveTask: async (id) => {
    await window.pepperflow.tasks.archive(id)
    await get().fetch()
  },

  restoreTask: async (id) => {
    await window.pepperflow.tasks.restore(id)
    await get().fetch()
  },
}))

// ─── Selectors ─────────────────────────────────────────────────────────

const priorityOrder: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export function useFilteredTasks() {
  const { tasks, filter, sort, searchQuery } = useTaskStore()

  let filtered = [...tasks]

  // Apply filter
  switch (filter) {
    case 'active':
      filtered = filtered.filter((t) => t.status === 'active')
      break
    case 'completed':
      filtered = filtered.filter((t) => t.status === 'completed')
      break
    case 'archived':
      filtered = filtered.filter((t) => t.status === 'archived')
      break
    case 'high-priority':
      filtered = filtered.filter((t) => t.priority === 'high' || t.priority === 'critical')
      break
    case 'due-this-week': {
      const now = new Date()
      const weekEnd = new Date(now)
      weekEnd.setDate(weekEnd.getDate() + 7)
      filtered = filtered.filter(
        (t) => t.dueDate && new Date(t.dueDate) <= weekEnd && t.status === 'active'
      )
      break
    }
    case 'has-reminder':
      filtered = filtered.filter((t) => t.reminderAt !== null)
      break
    case 'recurring':
      filtered = filtered.filter((t) => t.recurrence !== 'none')
      break
  }

  // Apply search
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase()
    filtered = filtered.filter(
      (t) => t.title.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q)
    )
  }

  // Apply sort
  filtered.sort((a, b) => {
    switch (sort) {
      case 'priority':
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      case 'due-date': {
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      }
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'title':
        return a.title.localeCompare(b.title)
      default:
        return 0
    }
  })

  return filtered
}
