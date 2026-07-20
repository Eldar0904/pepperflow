import { useEffect } from 'react'
import { AppearanceSettings } from './AppearanceSettings'
import { SyncSettings } from './SyncSettings'
import { ConnectionSettings } from './ConnectionSettings'
import { BriefingSettings } from './BriefingSettings'
import { ReminderSettings } from './ReminderSettings'
import { DataSettings } from './DataSettings'
import { KeyboardShortcuts } from './KeyboardShortcuts'
import { AboutSection } from './AboutSection'
import { useSettingsStore } from './use-settings'

/**
 * Full settings panel — single scrollable page with grouped sections.
 */
export function SettingsView() {
  const { fetch } = useSettingsStore()

  useEffect(() => {
    fetch()
  }, [])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-lg mx-auto px-6 py-6 space-y-8 animate-fade-in">
        <AppearanceSettings />
        <Divider />
        <SyncSettings />
        <Divider />
        <ConnectionSettings />
        <Divider />
        <div className="rounded-lg border border-dashed border-border px-4 py-3 space-y-1">
          <p className="text-body-sm font-medium text-foreground">Scheduling & reminders</p>
          <p className="text-caption text-foreground-muted">
            Briefing schedules and task reminders are saved locally, but automation is not active yet.
          </p>
        </div>
        <BriefingSettings />
        <Divider />
        <ReminderSettings />
        <Divider />
        <DataSettings />
        <Divider />
        <KeyboardShortcuts />
        <Divider />
        <AboutSection />

        {/* Bottom spacer */}
        <div className="h-8" />
      </div>
    </div>
  )
}

function Divider() {
  return <hr className="border-border" />
}
