import { cn } from '@/lib/cn'

interface StatusBarProps {
  className?: string
}

/**
 * Bottom status bar — local mode indicator + date.
 */
export function StatusBar({ className }: StatusBarProps) {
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
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-success" />
        <span>Local mode · AI coming soon</span>
      </div>

      <span>{today}</span>
    </footer>
  )
}
