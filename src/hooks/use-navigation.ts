import { create } from 'zustand'

export type FeatureTab = 'tasks' | 'chat' | 'agents' | 'briefing' | 'settings'

interface NavigationStore {
  activeTab: FeatureTab
  setActiveTab: (tab: FeatureTab) => void
}

export const useNavigation = create<NavigationStore>((set) => ({
  activeTab: 'tasks',
  setActiveTab: (tab) => set({ activeTab: tab }),
}))
