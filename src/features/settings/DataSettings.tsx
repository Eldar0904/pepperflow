import { useState } from 'react'
import { Download, Trash2, FolderOpen } from 'lucide-react'
import { Button } from '@/components/ui'
import { ConfirmDialog } from '@/features/chat/ConfirmDialog'
import { useSettingsStore } from './use-settings'

export function DataSettings() {
  const { settings, exportTasks, clearChat } = useSettingsStore()
  const [clearDialogOpen, setClearDialogOpen] = useState(false)

  const handleClear = async () => {
    await clearChat()
    setClearDialogOpen(false)
  }

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Data</h2>

      <div className="space-y-4">
        {/* Export tasks */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-body-sm">Export tasks</span>
            <p className="text-caption text-foreground-muted">Download all tasks as JSON</p>
          </div>
          <Button variant="secondary" size="sm" onClick={exportTasks}>
            <Download size={14} />
            Export JSON
          </Button>
        </div>

        {/* Task store path */}
        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">Task store location</label>
          <div className="flex items-center gap-2">
            <code className="flex-1 px-3 py-1.5 rounded bg-surface-sunken text-body-sm font-mono text-foreground-muted truncate">
              %LOCALAPPDATA%\hermes\data\pepperflow\tasks.json
            </code>
            <Button variant="ghost" size="icon" title="Open in Explorer">
              <FolderOpen size={14} />
            </Button>
          </div>
        </div>

        {/* Chat history */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-body-sm">Chat history</span>
            <p className="text-caption text-foreground-muted">
              {settings.chatMessageCount > 0
                ? `${settings.chatMessageCount} messages`
                : 'No messages'}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setClearDialogOpen(true)}
            className="text-error"
          >
            <Trash2 size={14} />
            Clear
          </Button>
        </div>
      </div>

      {/* Clear confirmation */}
      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear chat history?"
        description="This will remove all messages and start a fresh session with Hermes. This cannot be undone."
        confirmLabel="Clear"
        variant="danger"
        onConfirm={handleClear}
        onCancel={() => setClearDialogOpen(false)}
      />
    </section>
  )
}
