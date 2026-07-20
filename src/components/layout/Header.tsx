import { ReactNode } from 'react'

interface HeaderProps {
  title: string
  children?: ReactNode // Action buttons go here
}

/**
 * Feature header bar — draggable titlebar region.
 * Left: feature title. Right: slot for action buttons.
 */
export function Header({ title, children }: HeaderProps) {
  return (
    <header className="drag-region flex items-center justify-between h-12 px-5 border-b border-border bg-surface shrink-0">
      <h1 className="text-heading-md text-foreground no-drag">{title}</h1>
      <div className="no-drag flex items-center gap-2">
        {children}
      </div>
    </header>
  )
}
