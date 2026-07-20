import { useEffect } from 'react'
import { X, Calendar } from 'lucide-react'
import { Button } from '@/components/ui'
import { useBriefingStore } from './use-briefing'
import type { Briefing } from '@shared/schemas/briefing.schema'

interface BriefingHistoryProps {
  open: boolean
  onClose: () => void
  onSelect: (briefing: Briefing) => void
}

/**
 * Side drawer showing past briefings by date.
 */
export function BriefingHistory({ open, onClose, onSelect }: BriefingHistoryProps) {
  const { history, fetchHistory } = useBriefingStore()

  useEffect(() => {
    if (open) fetchHistory(14)
  }, [open])

  // Escape key
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      {/* Drawer */}
      <aside className="relative w-full max-w-xs bg-surface border-l border-border shadow-elevation-2 flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h2 className="text-heading-md">Briefing History</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={16} />
          </Button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto py-2">
          {history.length === 0 ? (
            <p className="text-body-sm text-foreground-muted text-center py-8">
              No past briefings yet.
            </p>
          ) : (
            <div className="space-y-0.5">
              {history.map((briefing) => (
                <button
                  key={briefing.id}
                  onClick={() => onSelect(briefing)}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-surface-sunken transition-colors"
                >
                  <Calendar size={14} className="text-foreground-muted shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-body-sm font-medium">
                      {formatBriefingDate(briefing.date)}
                    </div>
                    <div className="text-caption text-foreground-muted truncate">
                      {briefing.sections.length} agent{briefing.sections.length !== 1 ? 's' : ''} · {briefing.composedSummary.slice(0, 60)}...
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

function formatBriefingDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}
