import { Pencil, Trash2, GripVertical } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Badge, Button } from '@/components/ui'
import type { AgentPersona } from '@shared/schemas/agent.schema'

interface AgentCardProps {
  agent: AgentPersona
  onToggle: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

/**
 * Agent card — shows summary with toggle switch, edit/delete actions.
 */
export function AgentCard({ agent, onToggle, onEdit, onDelete }: AgentCardProps) {
  const weightPercent = Math.round(agent.briefingWeight * 100)
  const weightBars = Math.round(agent.briefingWeight * 5)

  return (
    <div
      className={cn(
        'group rounded-lg border border-border bg-surface-raised p-4 transition-shadow hover:shadow-elevation-1',
        !agent.active && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Drag handle (future) */}
        <div className="mt-1 text-foreground-muted/40 cursor-grab hidden group-hover:block">
          <GripVertical size={14} />
        </div>

        {/* Avatar */}
        <span className="text-2xl shrink-0" role="img" aria-label={agent.name}>
          {agent.avatar}
        </span>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-body font-medium truncate">{agent.name}</h3>
            <Badge variant={agent.active ? 'accent' : 'default'}>
              {agent.active ? 'Active' : 'Inactive'}
            </Badge>
            {agent.readOnly && <Badge variant="default">Read only</Badge>}
          </div>
          <p className="text-body-sm text-foreground-muted mt-0.5">{agent.role}</p>

          {/* Skills */}
          <div className="flex flex-wrap gap-1 mt-2">
            {agent.skills.map((skill, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 rounded text-caption bg-surface-sunken text-foreground-muted"
              >
                {skill.type.replace(/_/g, ' ')}
              </span>
            ))}
          </div>

          {/* Schedule + weight */}
          <div className="flex items-center gap-4 mt-2 text-caption text-foreground-muted">
            <span>Schedule: {agent.schedule}</span>
            <span className="flex items-center gap-1">
              Weight:
              <span className="flex gap-px">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'w-1.5 h-3 rounded-sm',
                      i < weightBars ? 'bg-accent' : 'bg-surface-sunken'
                    )}
                  />
                ))}
              </span>
              <span className="ml-0.5">{weightPercent}%</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Toggle switch */}
          <button
            onClick={() => onToggle(agent.id)}
            className={cn(
              'relative w-9 h-5 rounded-full transition-colors',
              agent.active ? 'bg-accent' : 'bg-border'
            )}
            title={agent.active ? 'Deactivate' : 'Activate'}
          >
            <span
              className={cn(
                'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform',
                agent.active ? 'left-[18px]' : 'left-0.5'
              )}
            />
          </button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(agent.id)}
            title={agent.readOnly ? 'Read only' : 'Edit'}
            disabled={agent.readOnly}
          >
            <Pencil size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(agent.id)}
            title={agent.readOnly ? 'Read only' : 'Delete'}
            disabled={agent.readOnly}
          >
            <Trash2 size={14} className="text-error" />
          </Button>
        </div>
      </div>
    </div>
  )
}
