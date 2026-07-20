import { useEffect } from 'react'
import { Shell, Sidebar, Header, StatusBar } from '@/components/layout'
import { ToastContainer } from '@/components/ui'
import { ErrorBoundary } from '@/components/common'
import { useTheme } from '@/hooks/use-theme'
import { useNavigation, type FeatureTab } from '@/hooks/use-navigation'
import { useSettingsStore } from '@/features/settings/use-settings'
import { TaskView } from '@/features/tasks'
import { ChatView } from '@/features/chat'
import { AgentManager } from '@/features/agents'
import { BriefingView } from '@/features/briefing'
import { SettingsView } from '@/features/settings'

const featureTitles: Record<FeatureTab, string> = {
  tasks: 'Tasks',
  chat: 'Chat',
  agents: 'Agents',
  briefing: 'Daily Briefing',
  settings: 'Settings',
}

const featureViews: Record<FeatureTab, () => JSX.Element> = {
  tasks: TaskView,
  chat: ChatView,
  agents: AgentManager,
  briefing: BriefingView,
  settings: SettingsView,
}

export default function App() {
  useTheme()
  const { activeTab } = useNavigation()
  const fetchSettings = useSettingsStore((s) => s.fetch)

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.shiftKey && !e.altKey) {
        const tabs: FeatureTab[] = ['tasks', 'chat', 'agents', 'briefing', 'settings']
        const num = parseInt(e.key)
        if (num >= 1 && num <= 5) {
          e.preventDefault()
          useNavigation.getState().setActiveTab(tabs[num - 1])
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const FeatureView = featureViews[activeTab]

  return (
    <Shell>
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header title={featureTitles[activeTab]} />
        <ErrorBoundary>
          <main className="flex-1 overflow-y-auto">
            <FeatureView />
          </main>
        </ErrorBoundary>
        <StatusBar />
      </div>
      <ToastContainer />
    </Shell>
  )
}
