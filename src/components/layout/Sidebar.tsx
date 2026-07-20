import {
  CheckSquare,
  MessageSquare,
  Bot,
  Sun,
  Settings,
  Moon,
  Monitor,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useNavigation, type FeatureTab } from '@/hooks/use-navigation'
import { useThemeStore } from '@/hooks/use-theme'

const navItems: { icon: typeof CheckSquare; label: string; id: FeatureTab }[] = [
  { icon: CheckSquare, label: 'Tasks', id: 'tasks' },
  { icon: MessageSquare, label: 'Chat', id: 'chat' },
  { icon: Bot, label: 'Agents', id: 'agents' },
  { icon: Sun, label: 'Briefing', id: 'briefing' },
  { icon: Settings, label: 'Settings', id: 'settings' },
]

const themeIcons = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

/**
 * Left sidebar navigation — icon-only (64px wide).
 * Active tab has accent left-border + filled appearance.
 */
export function Sidebar() {
  const { activeTab, setActiveTab } = useNavigation()
  const { theme, setTheme } = useThemeStore()

  const cycleTheme = () => {
    const next = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system'
    setTheme(next)
  }

  const ThemeIcon = themeIcons[theme]

  return (
    <aside className="flex flex-col items-center w-16 py-4 border-r border-border bg-surface-sunken">
      {/* Navigation */}
      <nav className="flex flex-col items-center gap-1 flex-1">
        {navItems.map(({ icon: Icon, label, id }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              title={label}
              onClick={() => setActiveTab(id)}
              className={cn(
                'relative w-10 h-10 rounded-lg flex items-center justify-center transition-colors',
                'text-foreground-muted hover:text-foreground hover:bg-surface',
                isActive && 'text-accent bg-surface shadow-elevation-0'
              )}
            >
              {/* Active indicator bar */}
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent" />
              )}
              <Icon size={20} />
            </button>
          )
        })}
      </nav>

      {/* Bottom: theme toggle */}
      <button
        title={`Theme: ${theme}`}
        onClick={cycleTheme}
        className="w-10 h-10 rounded-lg flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface transition-colors"
      >
        <ThemeIcon size={18} />
      </button>
    </aside>
  )
}
