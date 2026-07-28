/**
 * Agent Runner — builds briefing sections from agent personas + task context.
 * AI provider execution is not wired yet; returns a clear offline placeholder.
 */

import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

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
  const active = tasks.filter((t) => t.status === 'active' || t.status === 'todo' || t.status === 'in_progress')
  const lines: string[] = []
  lines.push(`Active tasks: ${active.length}`)
  for (const task of active.slice(0, 10)) {
    lines.push(`- [${task.priority}] ${task.title}`)
  }
  return lines.join('\n')
}

/**
 * Execute a single agent against the current task context.
 * Placeholder until an AI provider is connected.
 */
export async function runAgent(agent: AgentPersona): Promise<AgentRunResult> {
  const tasks = loadTasks()
  const taskContext = buildTaskContext(tasks)

  return {
    agentId: agent.id,
    agentName: agent.name,
    agentRole: agent.role,
    agentAvatar: agent.avatar,
    content:
      `AI analysis for **${agent.name}** (${agent.role}) is not available yet — no AI provider is connected.\n\n` +
      `Current task snapshot:\n${taskContext || '(no active tasks)'}`,
    highlights: [],
    relatedTaskIds: [],
    generatedAt: new Date().toISOString(),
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

  const results = await Promise.allSettled(activeAgents.map((agent) => runAgent(agent)))

  return results
    .filter((r): r is PromiseFulfilledResult<AgentRunResult> => r.status === 'fulfilled')
    .map((r) => r.value)
}
