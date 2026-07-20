import { registerTaskHandlers } from './tasks.ipc'
import { registerChatHandlers } from './chat.ipc'
import { registerAgentHandlers } from './agents.ipc'
import { registerBriefingHandlers } from './briefing.ipc'

/**
 * Register all IPC handlers.
 * Call once from main.ts after app.whenReady().
 */
export function registerAllIpcHandlers() {
  registerTaskHandlers()
  registerChatHandlers()
  registerAgentHandlers()
  registerBriefingHandlers()
}
