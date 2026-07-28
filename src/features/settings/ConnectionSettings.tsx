import { Sparkles } from 'lucide-react'

/**
 * AI provider settings — placeholder until a provider is wired.
 */
export function ConnectionSettings() {
  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">AI Provider</h2>

      <div className="rounded-lg border border-border bg-surface-sunken px-4 py-4 space-y-2">
        <div className="flex items-center gap-2 text-foreground">
          <Sparkles size={16} className="text-accent" />
          <span className="text-body-sm font-medium">Coming soon</span>
        </div>
        <p className="text-body-sm text-foreground-muted">
          Chat, agent runs, briefings, and voice transcription are placeholders until an AI
          provider is connected. Pineapple is not linked to Hermes. Local task and agent
          management works offline.
        </p>
      </div>
    </section>
  )
}
