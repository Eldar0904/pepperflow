import { Download, FolderOpen } from 'lucide-react'
import { Button } from '@/components/ui'
import { useSettingsStore } from './use-settings'

export function DataSettings() {
  const { settings, dataPath, taskCount, exportTasks, openDataFolder } = useSettingsStore()

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Data</h2>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-body-sm">Export tasks</span>
            <p className="text-caption text-foreground-muted">
              {taskCount > 0 ? `Download ${taskCount} tasks as JSON` : 'Download all tasks as JSON'}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={exportTasks}>
            <Download size={14} />
            Export JSON
          </Button>
        </div>

        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">Data folder</label>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-1.5 rounded bg-surface-sunken text-body-sm font-mono text-foreground-muted truncate">
              {dataPath || 'Loading…'}
            </code>
            <Button variant="ghost" size="icon" title="Open in Explorer" onClick={openDataFolder}>
              <FolderOpen size={14} />
            </Button>
          </div>
          <p className="text-caption text-foreground-muted mt-1">
            Theme and preferences are saved in settings.json
            {settings.theme ? ` (theme: ${settings.theme})` : ''}
          </p>
        </div>
      </div>
    </section>
  )
}
