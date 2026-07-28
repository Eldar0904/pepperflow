import { useState, useEffect } from 'react'
import { X, FlaskConical, Loader2 } from 'lucide-react'
import { Button, Input } from '@/components/ui'
import { AvatarPicker } from './AvatarPicker'
import { AgentSkillPicker } from './AgentSkillPicker'
import { WeightSlider } from './WeightSlider'
import { useAgentStore } from './use-agents'
import type { AgentPersona, AgentSkillType, AgentSchedule } from '@shared/schemas/agent.schema'

interface AgentEditorProps {
  agent: AgentPersona | null   // null = create mode
  open: boolean
  onClose: () => void
}

const scheduleOptions: { value: AgentSchedule; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'manual', label: 'Manual only' },
]

/**
 * Full agent editor — slide-over panel.
 * Create or edit an agent persona.
 */
export function AgentEditor({ agent, open, onClose }: AgentEditorProps) {
  const { createAgent, updateAgent, testAgent, testResult, testLoading, clearTestResult } = useAgentStore()

  // Form state
  const [avatar, setAvatar] = useState('🤖')
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [systemPrompt, setSystemPrompt] = useState('')
  const [skills, setSkills] = useState<AgentSkillType[]>([])
  const [schedule, setSchedule] = useState<AgentSchedule>('daily')
  const [briefingWeight, setBriefingWeight] = useState(0.5)

  // Populate form when editing
  useEffect(() => {
    if (agent) {
      setAvatar(agent.avatar)
      setName(agent.name)
      setRole(agent.role)
      setSystemPrompt(agent.systemPrompt)
      setSkills(agent.skills.map((s) => s.type))
      setSchedule(agent.schedule)
      setBriefingWeight(agent.briefingWeight)
    } else {
      setAvatar('🤖')
      setName('')
      setRole('')
      setSystemPrompt('')
      setSkills([])
      setSchedule('daily')
      setBriefingWeight(0.5)
    }
    clearTestResult()
  }, [agent, open])

  // Escape key
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  const handleSave = async () => {
    if (!name.trim() || !systemPrompt.trim() || skills.length === 0) return

    const data = {
      avatar,
      name: name.trim(),
      role: role.trim(),
      systemPrompt: systemPrompt.trim(),
      skills: skills.map((type) => ({ type, config: {} })),
      schedule,
      briefingWeight,
      active: agent?.active ?? true,
    }

    if (agent) {
      await updateAgent(agent.id, data)
    } else {
      await createAgent(data)
    }
    onClose()
  }

  const handleTest = () => {
    if (agent) {
      testAgent(agent.id)
    }
  }

  const isValid = name.trim() && systemPrompt.trim().length >= 10 && skills.length > 0

  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />

      {/* Panel */}
      <aside className="relative w-full max-w-md bg-surface border-l border-border shadow-elevation-2 flex flex-col animate-slide-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <h2 className="text-heading-md">{agent ? 'Edit Agent' : 'New Agent'}</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={16} />
          </Button>
        </div>

        {/* Form (scrollable) */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Avatar + Name row */}
          <div className="flex items-start gap-3">
            <AvatarPicker value={avatar} onChange={setAvatar} />
            <div className="flex-1 space-y-2">
              <div>
                <label className="text-caption text-foreground-muted block mb-1">Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Prioritizer"
                  maxLength={50}
                />
              </div>
              <div>
                <label className="text-caption text-foreground-muted block mb-1">Role</label>
                <Input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Focus & Priority Coach"
                  maxLength={320}
                />
              </div>
            </div>
          </div>

          {/* System Prompt */}
          <div>
            <label className="text-caption text-foreground-muted block mb-1">
              System Prompt
              <span className="text-foreground-muted/60 ml-1">({systemPrompt.length}/12000)</span>
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="Describe this agent's personality, perspective, and how it should analyze your tasks..."
              rows={6}
              maxLength={12000}
              className="flex w-full rounded border border-border bg-surface px-3 py-2 text-body placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-border-focus resize-none transition-colors font-mono text-body-sm"
            />
          </div>

          {/* Skills */}
          <div>
            <label className="text-caption text-foreground-muted block mb-2">
              Skills <span className="text-foreground-muted/60">(select at least 1)</span>
            </label>
            <AgentSkillPicker selected={skills} onChange={setSkills} />
          </div>

          {/* Schedule */}
          <div>
            <label className="text-caption text-foreground-muted block mb-2">Schedule</label>
            <div className="flex gap-2">
              {scheduleOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSchedule(opt.value)}
                  className={`px-3 py-1.5 rounded text-caption border transition-colors ${
                    schedule === opt.value
                      ? 'border-accent bg-accent/5 text-foreground'
                      : 'border-border text-foreground-muted hover:border-foreground/30'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Briefing Weight */}
          <div>
            <label className="text-caption text-foreground-muted block mb-2">Briefing Weight</label>
            <WeightSlider value={briefingWeight} onChange={setBriefingWeight} />
          </div>

          {/* Test button */}
          {agent && (
            <div className="border border-border rounded-lg p-3">
              <button
                type="button"
                onClick={handleTest}
                disabled={testLoading}
                className="flex items-center gap-2 text-body-sm text-accent hover:text-pepper-600 font-medium transition-colors disabled:opacity-50"
              >
                {testLoading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <FlaskConical size={14} />
                )}
                {testLoading ? 'Running...' : 'Test this agent'}
              </button>
              <p className="text-caption text-foreground-muted mt-1">
                Run against your current tasks to preview output
              </p>

              {/* Test result */}
              {testResult && (
                <div className="mt-3 p-3 rounded bg-surface-sunken text-body-sm whitespace-pre-wrap">
                  {testResult}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-border shrink-0">
          {agent && (
            <Button variant="ghost" size="sm" className="text-error">
              Delete Agent
            </Button>
          )}
          <div className="flex gap-2 ml-auto">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} disabled={!isValid}>
              {agent ? 'Save Changes' : 'Create Agent'}
            </Button>
          </div>
        </div>
      </aside>
    </div>
  )
}
