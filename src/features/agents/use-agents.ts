import { create } from 'zustand'
import type { AgentPersona, CreateAgent, AgentSkillType } from '@shared/schemas/agent.schema'

// ─── Types ─────────────────────────────────────────────────────────────

interface AgentStore {
  agents: AgentPersona[]
  loading: boolean
  selectedAgentId: string | null
  testResult: string | null
  testLoading: boolean

  // Actions
  fetch: () => Promise<void>
  selectAgent: (id: string | null) => void
  createAgent: (agent: CreateAgent) => Promise<void>
  updateAgent: (id: string, patch: Partial<AgentPersona>) => Promise<void>
  deleteAgent: (id: string) => Promise<void>
  toggleAgent: (id: string) => Promise<void>
  testAgent: (id: string) => Promise<void>
  clearTestResult: () => void
}

// ─── Store ─────────────────────────────────────────────────────────────

export const useAgentStore = create<AgentStore>((set, get) => ({
  agents: [],
  loading: false,
  selectedAgentId: null,
  testResult: null,
  testLoading: false,

  fetch: async () => {
    set({ loading: true })
    try {
      const agents = await window.pepperflow.agents.list()
      set({ agents, loading: false })
    } catch (e) {
      console.error('[AgentStore] fetch failed:', e)
      set({ loading: false })
    }
  },

  selectAgent: (id) => set({ selectedAgentId: id }),

  createAgent: async (agent) => {
    await window.pepperflow.agents.create(agent)
    await get().fetch()
  },

  updateAgent: async (id, patch) => {
    await window.pepperflow.agents.update(id, patch)
    await get().fetch()
  },

  deleteAgent: async (id) => {
    await window.pepperflow.agents.delete(id)
    set((state) => ({
      selectedAgentId: state.selectedAgentId === id ? null : state.selectedAgentId,
    }))
    await get().fetch()
  },

  toggleAgent: async (id) => {
    await window.pepperflow.agents.toggle(id)
    await get().fetch()
  },

  testAgent: async (id) => {
    set({ testLoading: true, testResult: null })
    const agent = get().agents.find((a) => a.id === id)
    set({
      testResult: `**${agent?.name || 'Agent'}** — agent runs are coming soon.\n\nConnect an AI provider to test this persona against your tasks.`,
      testLoading: false,
    })
  },

  clearTestResult: () => set({ testResult: null }),
}))

// ─── Selectors ─────────────────────────────────────────────────────────

export function useActiveAgents() {
  return useAgentStore((s) => s.agents.filter((a) => a.active))
}

export function useAgentById(id: string | null) {
  return useAgentStore((s) => (id ? s.agents.find((a) => a.id === id) : undefined))
}

// ─── Skill metadata ────────────────────────────────────────────────────

export const SKILL_OPTIONS: { type: AgentSkillType; label: string; description: string }[] = [
  { type: 'task_analysis', label: 'Task Analysis', description: 'Analyze task priorities and dependencies' },
  { type: 'deadline_tracking', label: 'Deadline Tracking', description: 'Monitor approaching and overdue deadlines' },
  { type: 'workload_balance', label: 'Workload Balance', description: 'Assess task volume and sustainability' },
  { type: 'goal_alignment', label: 'Goal Alignment', description: 'Map tasks to strategic goals' },
  { type: 'meeting_prep', label: 'Meeting Prep', description: 'Prepare context for upcoming meetings' },
  { type: 'pattern_recognition', label: 'Pattern Recognition', description: 'Spot trends in task completion and behavior' },
  { type: 'custom', label: 'Custom', description: 'User-defined skill logic' },
]
