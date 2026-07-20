import { cn } from '@/lib/cn'

interface StatusBarProps {
  hermesConnected?: boolean
  className?: string
}

/**
 * Bottom status bar — Hermes connection status + date.
 */
export function StatusBar({ hermesConnected = false, className }: StatusBarProps) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  return (
    <footer
      className={cn(
        'flex items-center justify-between h-6 px-4 border-t border-border bg-surface-sunken text-caption text-foreground-muted',
        className
      )}
    >
      {/* Left: connection status */}
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            hermesConnected ? 'bg-success' : 'bg-error'
          )}
        />
        <span>{hermesConnected ? 'Hermes connected' : 'Hermes offline'}</span>
      </div>

      {/* Right: date */}
      <span>{today}</span>
    </footer>
  )
}
