import { ipcMain } from 'electron'
import { randomUUID } from 'crypto'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import { queueTaskChange, isAuthenticated } from '../services/sync-client'

// ─── Store Path ────────────────────────────────────────────────────────

const DATA_DIR = join(app.getPath('userData'), 'data')
const TASKS_FILE = join(DATA_DIR, 'tasks.json')

interface Task {
  id: string
  title: string
  notes: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  status: 'active' | 'completed' | 'archived'
  dueDate: string | null
  reminderAt: string | null
  recurrence: 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly'
  createdAt: string
  completedAt: string | null
}

// ─── Persistence ───────────────────────────────────────────────────────

function loadTasks(): Task[] {
  try {
    if (existsSync(TASKS_FILE)) {
      return JSON.parse(readFileSync(TASKS_FILE, 'utf-8'))
    }
  } catch (e) {
    console.error('[tasks.ipc] Failed to load tasks:', e)
  }
  return []
}

function saveTasks(tasks: Task[]) {
  try {
    writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2))
  } catch (e) {
    console.error('[tasks.ipc] Failed to save tasks:', e)
  }
}

// Helper: queue for sync if authenticated
function syncTask(task: Task) {
  if (isAuthenticated()) {
    queueTaskChange(task)
  }
}

// ─── Register Handlers ─────────────────────────────────────────────────

export function registerTaskHandlers() {
  ipcMain.handle('tasks:list', async (_event, _filter?: string) => {
    return loadTasks()
  })

  ipcMain.handle('tasks:create', async (_event, data: Partial<Task>) => {
    const tasks = loadTasks()
    const newTask: Task = {
      id: randomUUID(),
      title: data.title || 'Untitled',
      notes: data.notes || '',
      priority: data.priority || 'medium',
      status: 'active',
      dueDate: data.dueDate || null,
      reminderAt: data.reminderAt || null,
      recurrence: data.recurrence || 'none',
      createdAt: new Date().toISOString(),
      completedAt: null,
    }
    tasks.push(newTask)
    saveTasks(tasks)
    syncTask(newTask)
    return newTask
  })

  ipcMain.handle('tasks:update', async (_event, id: string, patch: Partial<Task>) => {
    const tasks = loadTasks()
    const idx = tasks.findIndex((t) => t.id === id)
    if (idx === -1) throw new Error(`Task not found: ${id}`)

    tasks[idx] = { ...tasks[idx], ...patch }
    saveTasks(tasks)
    syncTask(tasks[idx])
    return tasks[idx]
  })

  ipcMain.handle('tasks:complete', async (_event, id: string) => {
    const tasks = loadTasks()
    const idx = tasks.findIndex((t) => t.id === id)
    if (idx === -1) throw new Error(`Task not found: ${id}`)

    tasks[idx].status = 'completed'
    tasks[idx].completedAt = new Date().toISOString()
    saveTasks(tasks)
    syncTask(tasks[idx])
    return tasks[idx]
  })

  ipcMain.handle('tasks:archive', async (_event, id: string) => {
    const tasks = loadTasks()
    const idx = tasks.findIndex((t) => t.id === id)
    if (idx === -1) throw new Error(`Task not found: ${id}`)

    tasks[idx].status = 'archived'
    saveTasks(tasks)
    syncTask(tasks[idx])
    return tasks[idx]
  })

  ipcMain.handle('tasks:restore', async (_event, id: string) => {
    const tasks = loadTasks()
    const idx = tasks.findIndex((t) => t.id === id)
    if (idx === -1) throw new Error(`Task not found: ${id}`)

    tasks[idx].status = 'active'
    tasks[idx].completedAt = null
    saveTasks(tasks)
    syncTask(tasks[idx])
    return tasks[idx]
  })
}
