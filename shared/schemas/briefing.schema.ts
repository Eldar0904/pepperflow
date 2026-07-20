import { z } from 'zod'

export const AgentBriefingSectionSchema = z.object({
  agentId: z.string().uuid(),
  agentName: z.string(),
  agentRole: z.string(),
  agentAvatar: z.string(),
  content: z.string(),                          // markdown body
  highlights: z.array(z.string()).default([]),   // key bullet points
  relatedTaskIds: z.array(z.string().uuid()).default([]),
  generatedAt: z.string().datetime(),
})

export const BriefingSchema = z.object({
  id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),  // YYYY-MM-DD
  sections: z.array(AgentBriefingSectionSchema),
  composedSummary: z.string(),                      // top-level merged summary
  generatedAt: z.string().datetime(),
})

export type AgentBriefingSection = z.infer<typeof AgentBriefingSectionSchema>
export type Briefing = z.infer<typeof BriefingSchema>
