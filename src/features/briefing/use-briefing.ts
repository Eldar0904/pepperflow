import { create } from 'zustand'
import type { Briefing, AgentBriefingSection } from '@shared/schemas/briefing.schema'

// ─── Types ─────────────────────────────────────────────────────────────

type BriefingStatus = 'idle' | 'generating' | 'error'

interface SectionLoadState {
  agentId: string
  status: 'pending' | 'done' | 'error'
}

interface BriefingStore {
  today: Briefing | null
  history: Briefing[]
  status: BriefingStatus
  sectionStates: SectionLoadState[]
  error: string | null
  historyOpen: boolean

  // Actions
  fetchToday: () => Promise<void>
  generate: () => Promise<void>
  fetchHistory: (limit?: number) => Promise<void>
  toggleHistory: () => void
}

// ─── Store ─────────────────────────────────────────────────────────────

export const useBriefingStore = create<BriefingStore>((set, get) => ({
  today: null,
  history: [],
  status: 'idle',
  sectionStates: [],
  error: null,
  historyOpen: false,

  fetchToday: async () => {
    try {
      const briefing = await window.pepperflow.briefing.getToday()
      set({ today: briefing || null })
    } catch (e: any) {
      console.error('[BriefingStore] fetchToday failed:', e)
    }
  },

  generate: async () => {
    set({ status: 'generating', error: null, sectionStates: [] })

    try {
      const briefing = await window.pepperflow.briefing.generate()
      set({
        today: briefing,
        status: 'idle',
        sectionStates: briefing.sections.map((s: AgentBriefingSection) => ({
          agentId: s.agentId,
          status: 'done' as const,
        })),
      })
    } catch (e: any) {
      set({ status: 'error', error: e.message || 'Failed to generate briefing' })
    }
  },

  fetchHistory: async (limit = 7) => {
    try {
      const history = await window.pepperflow.briefing.getHistory(limit)
      set({ history: history || [] })
    } catch (e) {
      console.error('[BriefingStore] fetchHistory failed:', e)
    }
  },

  toggleHistory: () => set((s) => ({ historyOpen: !s.historyOpen })),
}))
