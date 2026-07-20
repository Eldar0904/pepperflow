import { Settings } from 'lucide-react'
import { useTheme } from '@/hooks/use-theme'
import { Button } from '@/components/ui'

/**
 * Minimal settings view for Phase 1.
 * Shows theme selector and Hermes connection status.
 */
export function SettingsPlaceholder() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="p-6 max-w-lg mx-auto space-y-8 animate-fade-in">
      {/* Appearance */}
      <section>
        <h2 className="text-heading-md text-foreground mb-4">Appearance</h2>
        <div className="flex gap-2">
          {(['system', 'light', 'dark'] as const).map((t) => (
            <Button
              key={t}
              variant={theme === t ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
      </section>

      {/* Connection */}
      <section>
        <h2 className="text-heading-md text-foreground mb-4">Connection</h2>
        <div className="flex items-center gap-2 text-body-sm text-foreground-muted">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span>Hermes connected (localhost)</span>
        </div>
      </section>

      {/* About */}
      <section>
        <h2 className="text-heading-md text-foreground mb-4">About</h2>
        <p className="text-body-sm text-foreground-muted">
          Pepperflow v2.0.0 — Multi-agent personal assistant
        </p>
      </section>
    </div>
  )
}
