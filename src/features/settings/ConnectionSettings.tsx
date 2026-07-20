import { useState } from 'react'
import { RefreshCw, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button, Input } from '@/components/ui'
import { useSettingsStore } from './use-settings'

export function ConnectionSettings() {
  const { settings, checkingConnection, checkHermesConnection } = useSettingsStore()
  const [showKey, setShowKey] = useState(false)

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Connection</h2>

      <div className="space-y-4">
        {/* Hermes status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'w-2.5 h-2.5 rounded-full',
                settings.hermesConnected ? 'bg-success' : 'bg-error'
              )}
            />
            <span className="text-body-sm">
              {settings.hermesConnected
                ? `Hermes connected${settings.hermesLatency ? ` (${settings.hermesLatency}ms)` : ''}`
                : 'Hermes offline'
              }
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={checkHermesConnection}
            disabled={checkingConnection}
          >
            <RefreshCw size={14} className={checkingConnection ? 'animate-spin' : ''} />
            {checkingConnection ? 'Checking...' : 'Test'}
          </Button>
        </div>

        {/* Hermes URL */}
        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">Hermes URL</label>
          <Input
            value={settings.hermesUrl}
            onChange={() => {}}
            placeholder="http://localhost:3000"
            className="font-mono text-body-sm"
          />
        </div>

        {/* API Key */}
        <div>
          <label className="text-body-sm text-foreground-muted block mb-1">API Key</label>
          <div className="flex gap-2">
            <Input
              type={showKey ? 'text' : 'password'}
              value={settings.hermesApiKey || '••••••••••••'}
              onChange={() => {}}
              className="font-mono text-body-sm flex-1"
            />
            <Button variant="ghost" size="icon" onClick={() => setShowKey(!showKey)}>
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </Button>
          </div>
          <p className="text-caption text-foreground-muted mt-1">
            Stored in %LOCALAPPDATA%\hermes\.env — not exposed to renderer
          </p>
        </div>

        {/* Groq STT */}
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-success" />
          <span className="text-body-sm">Groq STT available</span>
        </div>
      </div>
    </section>
  )
}
