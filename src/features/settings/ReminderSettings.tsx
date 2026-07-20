import { cn } from '@/lib/cn'
import { useSettingsStore } from './use-settings'

const soundOptions = [
  { value: 'default', label: 'Default' },
  { value: 'chime', label: 'Chime' },
  { value: 'bell', label: 'Bell' },
  { value: 'none', label: 'Silent' },
]

const snoozeOptions = [
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
]

export function ReminderSettings() {
  const { settings, update } = useSettingsStore()

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Reminders</h2>

      <div className="space-y-4">
        {/* Enabled toggle */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-body-sm">Reminders enabled</span>
            <p className="text-caption text-foreground-muted">Windows notifications for task reminders</p>
          </div>
          <button
            onClick={() => update({ remindersEnabled: !settings.remindersEnabled })}
            className={cn(
              'relative w-9 h-5 rounded-full transition-colors',
              settings.remindersEnabled ? 'bg-accent' : 'bg-border'
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
                settings.remindersEnabled ? 'left-[18px]' : 'left-0.5'
              )}
            />
          </button>
        </div>

        {/* Sound */}
        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">Sound</label>
          <select
            value={settings.reminderSound}
            onChange={(e) =>
              update({
                reminderSound: e.target.value as 'default' | 'chime' | 'bell' | 'none',
              })
            }
            disabled={!settings.remindersEnabled}
            className="h-9 rounded border border-border bg-surface px-3 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 disabled:opacity-50 transition-colors"
          >
            {soundOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Snooze duration */}
        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">Snooze duration</label>
          <div className="flex gap-2">
            {snoozeOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => update({ snoozeDuration: opt.value })}
                disabled={!settings.remindersEnabled}
                className={cn(
                  'px-3 py-1.5 rounded text-caption border transition-colors',
                  settings.snoozeDuration === opt.value
                    ? 'border-accent bg-accent/5 text-foreground'
                    : 'border-border text-foreground-muted hover:border-foreground/30',
                  !settings.remindersEnabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
