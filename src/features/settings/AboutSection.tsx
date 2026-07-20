export function AboutSection() {
  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">About</h2>
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌶️</span>
          <div>
            <p className="text-body font-medium">Pepperflow v2.0.0</p>
            <p className="text-caption text-foreground-muted">
              Multi-agent personal assistant
            </p>
          </div>
        </div>
        <div className="mt-3 text-body-sm text-foreground-muted space-y-0.5">
          <p>Electron 31.0 · Node 20.x · Chromium 126</p>
          <p>React 18.3 · TypeScript 5.5 · Tailwind 3.4</p>
        </div>
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-caption text-foreground-muted">
            Built for personal use → department rollout → cross-org deployment.
          </p>
          <p className="text-caption text-foreground-muted mt-1">
            Local-first. Your data stays on your machine.
          </p>
        </div>
      </div>
    </section>
  )
}
