import { useEffect, useState } from 'react'
import { RefreshCw, Clock, Sun } from 'lucide-react'
import { Button } from '@/components/ui'
import { EmptyState } from '@/components/common'
import { BriefingSummary } from './BriefingSummary'
import { AgentSection } from './AgentSection'
import { BriefingSkeleton } from './BriefingSkeleton'
import { BriefingHistory } from './BriefingHistory'
import { useBriefingStore } from './use-briefing'
import { useActiveAgents } from '@/features/agents/use-agents'
import type { Briefing } from '@shared/schemas/briefing.schema'

/**
 * Top-level Daily Briefing view.
 * Shows today's multi-agent briefing or lets user generate one.
 */
export function BriefingView() {
  const { today, status, generate, fetchToday } = useBriefingStore()
  const activeAgents = useActiveAgents()
  const [historyOpen, setHistoryOpen] = useState(false)
  const [viewingBriefing, setViewingBriefing] = useState<Briefing | null>(null)

  useEffect(() => {
    fetchToday()
  }, [])

  const displayBriefing = viewingBriefing || today
  const isGenerating = status === 'generating'

  const handleGenerate = () => {
    setViewingBriefing(null)
    generate()
  }

  const handleHistorySelect = (briefing: Briefing) => {
    setViewingBriefing(briefing)
    setHistoryOpen(false)
  }

  const handleBackToToday = () => {
    setViewingBriefing(null)
  }

  // Format today's date for the header
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div className="flex flex-col h-full">
      {/* Action bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          {viewingBriefing && (
            <Button variant="ghost" size="sm" onClick={handleBackToToday}>
              ← Today
            </Button>
          )}
          <span className="text-body-sm text-foreground-muted">
            {viewingBriefing
              ? formatDate(viewingBriefing.date)
              : todayStr
            }
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setHistoryOpen(true)}
          >
            <Clock size={14} />
            History
          </Button>
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={isGenerating || activeAgents.length === 0}
          >
            <RefreshCw size={14} className={isGenerating ? 'animate-spin' : ''} />
            {isGenerating ? 'Generating...' : 'Regenerate'}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isGenerating ? (
          <BriefingSkeleton agentCount={activeAgents.length || 3} />
        ) : displayBriefing ? (
          <div className="space-y-4 px-5 py-4 animate-fade-in">
            {/* Composed summary */}
            <BriefingSummary
              text={displayBriefing.composedSummary}
              agentCount={displayBriefing.sections.length}
              generatedAt={displayBriefing.generatedAt}
            />

            {/* Agent sections */}
            {displayBriefing.sections.map((section) => (
              <AgentSection
                key={section.agentId}
                section={section}
                onTaskClick={(id) => {
                  // TODO: Navigate to task detail
                  console.log('Navigate to task:', id)
                }}
              />
            ))}

            {/* Footer */}
            <div className="flex items-center justify-center py-2">
              <span className="text-caption text-foreground-muted">
                {formatTime(displayBriefing.generatedAt)} · {displayBriefing.sections.length} agent{displayBriefing.sections.length !== 1 ? 's' : ''} contributed
              </span>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={Sun}
            title="No briefing yet today"
            description={
              activeAgents.length === 0
                ? 'No agents are active. Enable agents in the Agent Manager to get personalized briefings.'
                : 'Your daily briefing will appear here. Generate one now or wait for the scheduled time.'
            }
            action={
              activeAgents.length > 0
                ? { label: 'Generate Now', onClick: handleGenerate }
                : undefined
            }
          />
        )}
      </div>

      {/* History drawer */}
      <BriefingHistory
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSelect={handleHistorySelect}
      />
    </div>
  )
}

// ─── Helpers ───────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}
