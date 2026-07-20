import { type ReactNode } from 'react'
import { type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: {
    label: string
    onClick: () => void
  }
  children?: ReactNode
}

/**
 * Zero-state placeholder shown when a feature has no data.
 */
export function EmptyState({ icon: Icon, title, description, action, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-8 text-center animate-fade-in">
      <div className="w-12 h-12 rounded-full bg-surface-sunken flex items-center justify-center mb-4">
        <Icon size={24} className="text-foreground-muted" />
      </div>
      <h2 className="text-heading-md text-foreground mb-1">{title}</h2>
      <p className="text-body-sm text-foreground-muted max-w-[300px] mb-4">{description}</p>
      {action && (
        <Button variant="primary" size="md" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
      {children}
    </div>
  )
}
