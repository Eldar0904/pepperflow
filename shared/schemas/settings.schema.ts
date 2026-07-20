import { z } from 'zod'

export const ThemeSchema = z.enum(['system', 'light', 'dark'])

export const AppSettingsSchema = z.object({
  theme: ThemeSchema.default('system'),
  accentColor: z.string().default('pepper'),
  briefingTime: z.string().regex(/^\d{2}:\d{2}$/).default('08:30'),
  briefingDays: z.enum(['weekdays', 'daily', 'manual']).default('manual'),
  quietHoursStart: z.string().regex(/^\d{2}:\d{2}$/).default('22:00'),
  quietHoursEnd: z.string().regex(/^\d{2}:\d{2}$/).default('07:00'),
  briefingNotify: z.boolean().default(false),
  remindersEnabled: z.boolean().default(false),
  reminderSound: z.enum(['default', 'chime', 'bell', 'none']).default('default'),
  snoozeDuration: z.number().int().min(1).max(120).default(5),
})

export const UpdateAppSettingsSchema = AppSettingsSchema.partial()

export type AppSettings = z.infer<typeof AppSettingsSchema>
export type UpdateAppSettings = z.infer<typeof UpdateAppSettingsSchema>

export const DEFAULT_APP_SETTINGS: AppSettings = AppSettingsSchema.parse({})
