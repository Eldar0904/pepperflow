import { z } from 'zod'

export const TaskPrioritySchema = z.enum(['low', 'medium', 'high', 'critical'])
export const TaskStatusSchema = z.enum(['active', 'completed', 'archived'])
export const RecurrenceSchema = z.enum(['none', 'daily', 'weekdays', 'weekly', 'monthly'])

export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  notes: z.string().default(''),
  priority: TaskPrioritySchema.default('medium'),
  status: TaskStatusSchema,
  dueDate: z.string().datetime().nullable().default(null),
  reminderAt: z.string().datetime().nullable().default(null),
  recurrence: RecurrenceSchema.default('none'),
  createdAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable().default(null),
})

export const CreateTaskSchema = TaskSchema.omit({
  id: true,
  createdAt: true,
  completedAt: true,
  status: true,
})

export type Task = z.infer<typeof TaskSchema>
export type CreateTask = z.infer<typeof CreateTaskSchema>
export type TaskPriority = z.infer<typeof TaskPrioritySchema>
export type TaskStatus = z.infer<typeof TaskStatusSchema>
export type Recurrence = z.infer<typeof RecurrenceSchema>
