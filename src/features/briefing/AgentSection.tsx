import { useState } from 'react'
import { ChevronDown, ChevronUp, MoreHorizontal, ThumbsUp, ThumbsDown, VolumeX } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Badge } from '@/components/ui'
import type { AgentBriefingSection } from '@shared/schemas/briefing.schema'

interface AgentSectionProps {
  section: AgentBriefingSection
  onTaskClick?: (taskId: string) => void
}

/**
 * Collapsible card showing one agent's contribution to the briefing.
 */
export function AgentSection({ section, onTaskClick }: AgentSectionProps) {
  const [expanded, setExpanded] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="rounded-xl border border-border bg-surface-raised overflow-hidden transition-shadow hover:shadow-elevation-0">
      {/* Header (always visible) */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-surface-sunken/50 transition-colors"
      >
        <span className="text-xl" role="img" aria-label={section.agentName}>
          {section.agentAvatar}
        </span>
        <div className="flex-1 min-w-0">
          <span className="text-body font-medium">{section.agentName}</span>
          <span className="text-body-sm text-foreground-muted ml-2">{section.agentRole}</span>
        </div>

        {/* Menu button */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setMenuOpen(!menuOpen)
            }}
            className="w-7 h-7 rounded flex items-center justify-center text-foreground-muted hover:text-foreground hover:bg-surface-sunken transition-colors"
          >
            <MoreHorizontal size={14} />
          </button>

          {/* Dropdown menu */}
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-8 z-20 w-44 bg-surface-raised border border-border rounded-lg shadow-elevation-2 py-1 animate-fade-in">
                <MenuAction icon={ThumbsUp} label="This was helpful" onClick={() => setMenuOpen(false)} />
                <MenuAction icon={ThumbsDown} label="Not relevant" onClick={() => setMenuOpen(false)} />
                <MenuAction icon={VolumeX} label="Mute today" onClick={() => setMenuOpen(false)} />
              </div>
            </>
          )}
        </div>

        {/* Collapse toggle */}
        {expanded ? (
          <ChevronUp size={16} className="text-foreground-muted shrink-0" />
        ) : (
          <ChevronDown size={16} className="text-foreground-muted shrink-0" />
        )}
      </button>

      {/* Content (collapsible) */}
      {expanded && (
        <div className="px-5 pb-4 animate-fade-in">
          {/* Markdown content */}
          <div className="text-body text-foreground leading-relaxed whitespace-pre-wrap pl-9">
            {section.content}
          </div>

          {/* Related task chips */}
          {section.relatedTaskIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3 pl-9">
              {section.relatedTaskIds.map((id) => (
                <button
                  key={id}
                  onClick={() => onTaskClick?.(id)}
                  className="px-2 py-0.5 rounded-full text-caption bg-surface-sunken text-foreground-muted hover:text-accent hover:bg-accent/5 transition-colors"
                >
                  Task #{id.slice(0, 6)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Helper
function MenuAction({ icon: Icon, label, onClick }: { icon: typeof ThumbsUp; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-1.5 text-body-sm text-foreground-muted hover:text-foreground hover:bg-surface-sunken transition-colors"
    >
      <Icon size={13} />
      {label}
    </button>
  )
}
