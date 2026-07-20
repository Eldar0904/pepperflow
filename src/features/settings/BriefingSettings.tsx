import { cn } from '@/lib/cn'
import { useSettingsStore } from './use-settings'

const dayOptions = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays only' },
  { value: 'manual', label: 'Manual only' },
]

export function BriefingSettings() {
  const { settings, update } = useSettingsStore()

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Briefing Schedule</h2>

      <div className="space-y-4">
        {/* Time */}
        <div className="flex items-center gap-4">
          <div>
            <label className="text-body-sm text-foreground-muted block mb-1">Generate at</label>
            <input
              type="time"
              value={settings.briefingTime}
              onChange={(e) => update({ briefingTime: e.target.value })}
              className="h-9 rounded border border-border bg-surface px-3 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
            />
          </div>
          <div>
            <label className="text-body-sm text-foreground-muted block mb-1">Schedule</label>
            <select
              value={settings.briefingDays}
              onChange={(e) =>
                update({
                  briefingDays: e.target.value as 'weekdays' | 'daily' | 'manual',
                })
              }
              className="h-9 rounded border border-border bg-surface px-3 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
            >
              {dayOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quiet hours */}
        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">Quiet hours</label>
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={settings.quietHoursStart}
              onChange={(e) => update({ quietHoursStart: e.target.value })}
              className="h-9 rounded border border-border bg-surface px-3 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
            />
            <span className="text-body-sm text-foreground-muted">to</span>
            <input
              type="time"
              value={settings.quietHoursEnd}
              onChange={(e) => update({ quietHoursEnd: e.target.value })}
              className="h-9 rounded border border-border bg-surface px-3 text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 transition-colors"
            />
          </div>
        </div>

        {/* Auto-notify toggle */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-body-sm">Notify when ready</span>
            <p className="text-caption text-foreground-muted">Show Windows notification when briefing generates</p>
          </div>
          <ToggleSwitch
            value={settings.briefingNotify}
            onChange={(v) => update({ briefingNotify: v })}
          />
        </div>
      </div>
    </section>
  )
}

// Inline toggle (reusable)
function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={cn(
        'relative w-9 h-5 rounded-full transition-colors',
        value ? 'bg-accent' : 'bg-border'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
          value ? 'left-[18px]' : 'left-0.5'
        )}
      />
    </button>
  )
}
