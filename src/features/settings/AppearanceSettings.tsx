import { Sun, Moon, Monitor } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useThemeStore } from '@/hooks/use-theme'
import { useSettingsStore } from './use-settings'

const themes = [
  { value: 'system' as const, label: 'System', icon: Monitor },
  { value: 'light' as const, label: 'Light', icon: Sun },
  { value: 'dark' as const, label: 'Dark', icon: Moon },
]

const accentColors = [
  { value: 'pepper', label: 'Pepper Orange', color: '#ee7d21' },
  { value: 'blue', label: 'Ocean Blue', color: '#3b82f6' },
  { value: 'green', label: 'Forest Green', color: '#22c55e' },
  { value: 'purple', label: 'Royal Purple', color: '#a855f7' },
  { value: 'rose', label: 'Rose Pink', color: '#f43f5e' },
]

export function AppearanceSettings() {
  const { theme } = useThemeStore()
  const update = useSettingsStore((s) => s.update)

  const setTheme = (value: 'system' | 'light' | 'dark') => {
    void update({ theme: value })
  }

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Appearance</h2>

      {/* Theme */}
      <div className="mb-4">
        <label className="text-body-sm text-foreground-muted block mb-2">Theme</label>
        <div className="flex gap-2">
          {themes.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              onClick={() => setTheme(value)}
              className={cn(
                'flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors',
                theme === value
                  ? 'border-accent bg-accent/5 text-foreground'
                  : 'border-border text-foreground-muted hover:border-foreground/30'
              )}
            >
              <Icon size={16} />
              <span className="text-body-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Accent color */}
      <div>
        <label className="text-body-sm text-foreground-muted block mb-2">Accent Color</label>
        <div className="flex gap-2">
          {accentColors.map(({ value, label, color }) => (
            <button
              key={value}
              title={label}
              className={cn(
                'w-8 h-8 rounded-full border-2 transition-transform hover:scale-110',
                value === 'pepper' ? 'border-foreground/30 ring-2 ring-accent/30' : 'border-transparent'
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <p className="text-caption text-foreground-muted mt-1.5">
          Additional accent colors coming soon
        </p>
      </div>
    </section>
  )
}
