import { registerTaskHandlers } from './tasks.ipc'
import { registerChatHandlers } from './chat.ipc'
import { registerAgentHandlers } from './agents.ipc'
import { registerBriefingHandlers } from './briefing.ipc'
import { registerSyncHandlers } from './sync.ipc'
import { registerSettingsHandlers } from './settings.ipc'

/**
 * Register all IPC handlers.
 * Call once from main.ts after app.whenReady().
 */
export function registerAllIpcHandlers() {
  registerSettingsHandlers()
  registerTaskHandlers()
  registerChatHandlers()
  registerAgentHandlers()
  registerBriefingHandlers()
  registerSyncHandlers()
}
