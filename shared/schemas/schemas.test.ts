import { describe, expect, it } from 'vitest'
import {
  AppSettingsSchema,
  DEFAULT_APP_SETTINGS,
  UpdateAppSettingsSchema,
} from '../schemas/settings.schema'
import { CreateTaskSchema, TaskSchema } from '../schemas/task.schema'

describe('AppSettingsSchema', () => {
  it('provides stable defaults', () => {
    expect(DEFAULT_APP_SETTINGS.theme).toBe('system')
    expect(DEFAULT_APP_SETTINGS.briefingDays).toBe('manual')
    expect(DEFAULT_APP_SETTINGS.remindersEnabled).toBe(false)
  })

  it('accepts partial updates', () => {
    const patch = UpdateAppSettingsSchema.parse({ theme: 'dark' })
    const merged = AppSettingsSchema.parse({ ...DEFAULT_APP_SETTINGS, ...patch })
    expect(merged.theme).toBe('dark')
  })
})

describe('TaskSchema', () => {
  it('creates a valid task from create input', () => {
    const input = CreateTaskSchema.parse({ title: 'Ship pepperflow' })
    const task = TaskSchema.parse({
      ...input,
      id: '11111111-1111-4111-8111-111111111111',
      status: 'active',
      createdAt: new Date().toISOString(),
      completedAt: null,
    })

    expect(task.title).toBe('Ship pepperflow')
    expect(task.priority).toBe('medium')
    expect(task.status).toBe('active')
  })

  it('rejects empty titles', () => {
    expect(() => CreateTaskSchema.parse({ title: '' })).toThrow()
  })
})
