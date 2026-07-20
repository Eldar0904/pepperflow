import { ReactNode } from 'react'

interface ShellProps {
  children: ReactNode
}

/**
 * Root application frame.
 * Fills viewport, prevents overflow, provides base surface color.
 */
export function Shell({ children }: ShellProps) {
  return (
    <div className="flex h-screen w-screen bg-surface text-foreground overflow-hidden select-none">
      {children}
    </div>
  )
}
