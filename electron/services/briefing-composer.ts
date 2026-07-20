/**
 * Briefing Composer — merges multi-agent outputs into a unified daily briefing.
 *
 * Flow:
 * 1. Load active agents from registry
 * 2. Run all agents in parallel (via agent-runner)
 * 3. Generate a composed summary from all agent outputs
 * 4. Save the briefing to history
 * 5. Return the complete briefing object
 */

import { randomUUID } from 'crypto'
import { readFileSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import { runAllAgents } from './agent-runner'
import { queueBriefingChange, isAuthenticated } from './sync-client'

// ─── Types ─────────────────────────────────────────────────────────────

interface AgentBriefingSection {
  agentId: string
  agentName: string
  agentRole: string
  agentAvatar: string
  content: string
  highlights: string[]
  relatedTaskIds: string[]
  generatedAt: string
}

interface Briefing {
  id: string
  date: string
  sections: AgentBriefingSection[]
  composedSummary: string
  generatedAt: string
}

// ─── Persistence ───────────────────────────────────────────────────────

const DATA_DIR = join(app.getPath('userData'), 'data')
const BRIEFINGS_FILE = join(DATA_DIR, 'briefings.json')
const MAX_BRIEFING_HISTORY = 30

function loadBriefings(): Briefing[] {
  try {
    if (existsSync(BRIEFINGS_FILE)) {
      return JSON.parse(readFileSync(BRIEFINGS_FILE, 'utf-8'))
    }
  } catch {}
  return []
}

function saveBriefings(briefings: Briefing[]) {
  writeFileSync(BRIEFINGS_FILE, JSON.stringify(briefings.slice(-MAX_BRIEFING_HISTORY), null, 2))
}

// ─── Composed Summary ──────────────────────────────────────────────────

function composeSummary(sections: AgentBriefingSection[]): string {
  if (sections.length === 0) {
    return 'No active agents contributed to today\'s briefing.'
  }

  // Gather all highlights across agents
  const allHighlights = sections.flatMap((s) => s.highlights).slice(0, 6)

  const parts: string[] = []
  parts.push(`${sections.length} agent${sections.length > 1 ? 's' : ''} contributed to your briefing today.`)

  if (allHighlights.length > 0) {
    parts.push(`Key points: ${allHighlights.slice(0, 3).join('; ')}.`)
  }

  return parts.join(' ')
}

// ─── Public API ────────────────────────────────────────────────────────

/**
 * Generate a new briefing from all active agents.
 */
export async function generateBriefing(agents: any[]): Promise<Briefing> {
  const today = new Date().toISOString().slice(0, 10)

  // Run all active agents
  const sections = await runAllAgents(agents)

  // Compose summary
  const composedSummary = composeSummary(sections)

  const briefing: Briefing = {
    id: randomUUID(),
    date: today,
    sections,
    composedSummary,
    generatedAt: new Date().toISOString(),
  }

  // Save to history (replace today's if regenerating)
  const history = loadBriefings().filter((b) => b.date !== today)
  history.push(briefing)
  saveBriefings(history)

  if (isAuthenticated()) {
    queueBriefingChange(briefing)
  }

  return briefing
}

/**
 * Get today's briefing (if already generated).
 */
export function getTodayBriefing(): Briefing | null {
  const today = new Date().toISOString().slice(0, 10)
  const history = loadBriefings()
  return history.find((b) => b.date === today) || null
}

/**
 * Get briefing history.
 */
export function getBriefingHistory(limit = 7): Briefing[] {
  return loadBriefings().slice(-limit).reverse()
}
