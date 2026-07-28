import { z } from 'zod'

export const AgentSkillTypeSchema = z.enum([
  'task_analysis',
  'deadline_tracking',
  'workload_balance',
  'goal_alignment',
  'meeting_prep',
  'pattern_recognition',
  'custom',
])

export const AgentSkillSchema = z.object({
  type: AgentSkillTypeSchema,
  config: z.record(z.any()).default({}),
})

export const AgentScheduleSchema = z.enum(['daily', 'weekdays', 'weekly', 'manual'])

export const AgentPersonaSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(50),
  role: z.string().min(1).max(320),
  avatar: z.string().min(1),   // emoji or file path
  systemPrompt: z.string().min(10).max(12000),
  skills: z.array(AgentSkillSchema).min(1),
  briefingWeight: z.number().min(0).max(1).default(0.5),
  active: z.boolean().default(true),
  schedule: AgentScheduleSchema.default('daily'),
  readOnly: z.boolean().default(false),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const CreateAgentSchema = AgentPersonaSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  readOnly: true,
})

export type AgentSkill = z.infer<typeof AgentSkillSchema>
export type AgentSkillType = z.infer<typeof AgentSkillTypeSchema>
export type AgentSchedule = z.infer<typeof AgentScheduleSchema>
export type AgentPersona = z.infer<typeof AgentPersonaSchema>
export type CreateAgent = z.infer<typeof CreateAgentSchema>
