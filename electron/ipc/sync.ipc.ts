import { ipcMain } from 'electron'
import {
  login,
  register,
  loginWithGoogle,
  logout,
  getSyncStatus,
  pull,
  push,
} from '../services/sync-client'

export function registerSyncHandlers() {
  ipcMain.handle('sync:login', async (_event, email: string, password: string) => {
    return login(email, password)
  })

  ipcMain.handle(
    'sync:register',
    async (_event, email: string, password: string, displayName?: string) => {
      return register(email, password, displayName)
    }
  )

  ipcMain.handle('sync:loginGoogle', async () => {
    return loginWithGoogle()
  })

  ipcMain.handle('sync:logout', async () => {
    logout()
    return true
  })

  ipcMain.handle('sync:status', async () => {
    return getSyncStatus()
  })

  ipcMain.handle('sync:pull', async () => {
    return pull()
  })

  ipcMain.handle('sync:push', async () => {
    return push()
  })
}
