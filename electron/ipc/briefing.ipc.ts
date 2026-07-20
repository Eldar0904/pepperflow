import { ipcMain } from 'electron'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'
import { generateBriefing, getTodayBriefing, getBriefingHistory } from '../services/briefing-composer'

// ─── Helpers ───────────────────────────────────────────────────────────

const DATA_DIR = join(app.getPath('userData'), 'data')
const AGENTS_FILE = join(DATA_DIR, 'agents.json')

function loadAgents(): any[] {
  try {
    if (existsSync(AGENTS_FILE)) {
      return JSON.parse(readFileSync(AGENTS_FILE, 'utf-8'))
    }
  } catch {}
  return []
}

// ─── Register Handlers ─────────────────────────────────────────────────

export function registerBriefingHandlers() {
  ipcMain.handle('briefing:today', async () => {
    return getTodayBriefing()
  })

  ipcMain.handle('briefing:generate', async () => {
    const agents = loadAgents()
    return generateBriefing(agents)
  })

  ipcMain.handle('briefing:history', async (_event, limit?: number) => {
    return getBriefingHistory(limit)
  })
}
