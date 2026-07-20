import { FileText } from 'lucide-react'

interface BriefingSummaryProps {
  text: string
  agentCount: number
  generatedAt: string
}

/**
 * Composed summary card — sits at the top of the briefing.
 */
export function BriefingSummary({ text, agentCount, generatedAt }: BriefingSummaryProps) {
  const time = new Date(generatedAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="rounded-xl border border-border bg-surface-raised p-5 shadow-elevation-0">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-pepper-100 dark:bg-pepper-950 flex items-center justify-center shrink-0">
          <FileText size={16} className="text-pepper-600 dark:text-pepper-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-heading-md mb-1">Summary</h3>
          <p className="text-body text-foreground leading-relaxed">{text}</p>
          <p className="text-caption text-foreground-muted mt-3">
            {time} · {agentCount} agent{agentCount !== 1 ? 's' : ''} contributed
          </p>
        </div>
      </div>
    </div>
  )
}
