/**
 * Agent Runner — executes an agent persona against task context via Hermes.
 *
 * Each agent gets:
 * - Its systemPrompt as the system message
 * - A structured snapshot of the user's current tasks as context
 * - A directive to produce a briefing section
 *
 * Returns the agent's markdown output.
 */

import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

// ─── Types ─────────────────────────────────────────────────────────────

interface Task {
  id: string
  title: string
  notes: string
  priority: string
  status: string
  dueDate: string | null
  recurrence: string
  createdAt: string
  completedAt: string | null
}

interface AgentPersona {
  id: string
  name: string
  role: string
  avatar: string
  systemPrompt: string
  skills: { type: string; config: Record<string, any> }[]
  briefingWeight: number
  active: boolean
  schedule: string
}

interface AgentRunResult {
  agentId: string
  agentName: string
  agentRole: string
  agentAvatar: string
  content: string
  highlights: string[]
  relatedTaskIds: string[]
  generatedAt: string
}

// ─── Hermes Config ─────────────────────────────────────────────────────

const HERMES_BASE = 'http://localhost:3000'

// ─── Task Context Builder ──────────────────────────────────────────────

function loadTasks(): Task[] {
  const tasksFile = join(app.getPath('userData'), 'data', 'tasks.json')
  try {
    if (existsSync(tasksFile)) {
      return JSON.parse(readFileSync(tasksFile, 'utf-8'))
    }
  } catch {}
  return []
}

function buildTaskContext(tasks: Task[]): string {
  const active = tasks.filter((t) => t.status === 'active')
  const completedRecently = tasks.filter((t) => {
    if (t.status !== 'completed' || !t.completedAt) return false
    const completedAt = new Date(t.completedAt)
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    return completedAt > dayAgo
  })

  const now = new Date()
  const lines: string[] = []

  lines.push(`=== TASK SNAPSHOT (${now.toISOString().slice(0, 10)}) ===`)
  lines.push(`Active tasks: ${active.length}`)
  lines.push(`Completed in last 24h: ${completedRecently.length}`)
  lines.push('')

  // Active tasks with details
  lines.push('--- ACTIVE TASKS ---')
  for (const task of active) {
    let line = `- [${task.priority.toUpperCase()}] "${task.title}"`
    if (task.dueDate) {
      const due = new Date(task.dueDate)
      const daysUntil = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      if (daysUntil < 0) line += ` (OVERDUE by ${Math.abs(daysUntil)} days)`
      else if (daysUntil === 0) line += ' (DUE TODAY)'
      else line += ` (due in ${daysUntil} days)`
    }
    if (task.recurrence !== 'none') line += ` [recurring: ${task.recurrence}]`
    if (task.notes) line += `\n  Notes: ${task.notes.slice(0, 100)}`
    lines.push(line)
  }

  if (completedRecently.length > 0) {
    lines.push('')
    lines.push('--- COMPLETED RECENTLY ---')
    for (const task of completedRecently) {
      lines.push(`- ✓ "${task.title}" (completed ${task.completedAt?.slice(11, 16)})`)
    }
  }

  return lines.join('\n')
}

// ─── Agent Execution ───────────────────────────────────────────────────

/**
 * Execute a single agent against the current task context.
 */
export async function runAgent(agent: AgentPersona): Promise<AgentRunResult> {
  const tasks = loadTasks()
  const taskContext = buildTaskContext(tasks)

  const messages = [
    {
      role: 'system' as const,
      content: agent.systemPrompt,
    },
    {
      role: 'user' as const,
      content: `Here is my current task state. Please provide your analysis based on your role as "${agent.role}".\n\n${taskContext}`,
    },
  ]

  try {
    const res = await fetch(`${HERMES_BASE}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        stream: false,
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    if (!res.ok) {
      throw new Error(`Hermes error: ${res.status}`)
    }

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content || 'No response from agent.'

    // Extract bullet points as highlights
    const highlights = content
      .split('\n')
      .filter((line: string) => line.trim().startsWith('•') || line.trim().startsWith('-'))
      .map((line: string) => line.trim().replace(/^[•\-]\s*/, ''))
      .slice(0, 5)

    // Find related task IDs (match task titles mentioned in response)
    const activeTasks = tasks.filter((t) => t.status === 'active')
    const relatedTaskIds = activeTasks
      .filter((t) => content.toLowerCase().includes(t.title.toLowerCase().slice(0, 20)))
      .map((t) => t.id)

    return {
      agentId: agent.id,
      agentName: agent.name,
      agentRole: agent.role,
      agentAvatar: agent.avatar,
      content,
      highlights,
      relatedTaskIds,
      generatedAt: new Date().toISOString(),
    }
  } catch (e: any) {
    // Return a graceful fallback
    return {
      agentId: agent.id,
      agentName: agent.name,
      agentRole: agent.role,
      agentAvatar: agent.avatar,
      content: `⚠️ Unable to generate analysis. ${e.message || 'Hermes may be offline.'}`,
      highlights: [],
      relatedTaskIds: [],
      generatedAt: new Date().toISOString(),
    }
  }
}

/**
 * Execute all active agents in parallel.
 * Returns results sorted by briefingWeight (highest first).
 */
export async function runAllAgents(agents: AgentPersona[]): Promise<AgentRunResult[]> {
  const activeAgents = agents
    .filter((a) => a.active)
    .sort((a, b) => b.briefingWeight - a.briefingWeight)

  if (activeAgents.length === 0) return []

  // Run in parallel
  const results = await Promise.allSettled(
    activeAgents.map((agent) => runAgent(agent))
  )

  return results
    .filter((r): r is PromiseFulfilledResult<AgentRunResult> => r.status === 'fulfilled')
    .map((r) => r.value)
}
