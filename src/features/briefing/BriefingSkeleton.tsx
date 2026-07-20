/**
 * Skeleton loading state while briefing generates.
 * Each agent section fills in independently as it completes.
 */
export function BriefingSkeleton({ agentCount = 3 }: { agentCount?: number }) {
  return (
    <div className="space-y-4 px-5 py-4 animate-fade-in">
      {/* Summary skeleton */}
      <div className="rounded-xl border border-border bg-surface-raised p-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-surface-sunken animate-pulse-skeleton" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-20 rounded bg-surface-sunken animate-pulse-skeleton" />
            <div className="h-3 w-full rounded bg-surface-sunken animate-pulse-skeleton" />
            <div className="h-3 w-3/4 rounded bg-surface-sunken animate-pulse-skeleton" />
          </div>
        </div>
      </div>

      {/* Agent section skeletons */}
      {Array.from({ length: agentCount }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-surface-raised p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-surface-sunken animate-pulse-skeleton" />
            <div className="flex-1 space-y-1">
              <div className="h-4 w-32 rounded bg-surface-sunken animate-pulse-skeleton" />
              <div className="h-3 w-48 rounded bg-surface-sunken animate-pulse-skeleton" />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-caption text-foreground-muted">Generating...</span>
              <span className="flex gap-0.5">
                <span className="w-1 h-1 rounded-full bg-accent animate-bounce [animation-delay:0ms]" />
                <span className="w-1 h-1 rounded-full bg-accent animate-bounce [animation-delay:150ms]" />
                <span className="w-1 h-1 rounded-full bg-accent animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
          <div className="space-y-2 pl-11">
            <div className="h-3 w-full rounded bg-surface-sunken animate-pulse-skeleton" style={{ animationDelay: `${i * 200}ms` }} />
            <div className="h-3 w-5/6 rounded bg-surface-sunken animate-pulse-skeleton" style={{ animationDelay: `${i * 200 + 100}ms` }} />
            <div className="h-3 w-2/3 rounded bg-surface-sunken animate-pulse-skeleton" style={{ animationDelay: `${i * 200 + 200}ms` }} />
          </div>
        </div>
      ))}
    </div>
  )
}
