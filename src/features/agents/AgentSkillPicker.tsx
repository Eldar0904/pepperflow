import { cn } from '@/lib/cn'
import { SKILL_OPTIONS } from './use-agents'
import type { AgentSkillType } from '@shared/schemas/agent.schema'

interface AgentSkillPickerProps {
  selected: AgentSkillType[]
  onChange: (skills: AgentSkillType[]) => void
}

/**
 * Checkbox grid for selecting agent skills.
 */
export function AgentSkillPicker({ selected, onChange }: AgentSkillPickerProps) {
  const toggle = (type: AgentSkillType) => {
    if (selected.includes(type)) {
      onChange(selected.filter((s) => s !== type))
    } else {
      onChange([...selected, type])
    }
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {SKILL_OPTIONS.map((skill) => {
        const isSelected = selected.includes(skill.type)
        return (
          <button
            key={skill.type}
            type="button"
            onClick={() => toggle(skill.type)}
            className={cn(
              'flex flex-col items-start px-3 py-2 rounded-lg border text-left transition-colors',
              isSelected
                ? 'border-accent bg-accent/5'
                : 'border-border hover:border-foreground/30'
            )}
          >
            <span className={cn('text-body-sm font-medium', isSelected ? 'text-foreground' : 'text-foreground-muted')}>
              {skill.label}
            </span>
            <span className="text-caption text-foreground-muted mt-0.5 line-clamp-1">
              {skill.description}
            </span>
          </button>
        )
      })}
    </div>
  )
}
