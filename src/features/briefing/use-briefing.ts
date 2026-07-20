import { create } from 'zustand'
import type { Briefing } from '@shared/schemas/briefing.schema'

type BriefingStatus = 'idle' | 'generating' | 'error'

interface BriefingStore {
  today: Briefing | null
  history: Briefing[]
  status: BriefingStatus
  error: string | null
  historyOpen: boolean
  fetchToday: () => Promise<void>
  generate: () => Promise<void>
  fetchHistory: (limit?: number) => Promise<void>
  toggleHistory: () => void
}

/**
 * Briefing store placeholder — generation requires an AI provider.
 */
export const useBriefingStore = create<BriefingStore>((set) => ({
  today: null,
  history: [],
  status: 'idle',
  error: null,
  historyOpen: false,
  fetchToday: async () => {},
  generate: async () => {
    set({
      status: 'error',
      error: 'Briefing generation is coming soon. Connect an AI provider first.',
    })
  },
  fetchHistory: async () => {},
  toggleHistory: () => set((s) => ({ historyOpen: !s.historyOpen })),
}))
