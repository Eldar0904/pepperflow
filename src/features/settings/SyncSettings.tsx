import { useEffect, useState, type FormEvent } from 'react'
import { Cloud, CloudOff, Loader2, LogIn, LogOut, RefreshCw, UserPlus } from 'lucide-react'
import { Button, Input } from '@/components/ui'

type Mode = 'login' | 'register'

interface SyncStatus {
  authenticated: boolean
  email: string | null
  serverUrl: string
  lastSync: string | null
}

export function SyncSettings() {
  const [status, setStatus] = useState<SyncStatus | null>(null)
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refreshStatus = async () => {
    try {
      const next = await window.pepperflow.sync.status()
      setStatus(next)
    } catch {
      setStatus(null)
    }
  }

  useEffect(() => {
    void refreshStatus()
  }, [])

  const clearFeedback = () => {
    setMessage(null)
    setError(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    clearFeedback()
    setBusy(true)
    try {
      const ok =
        mode === 'login'
          ? await window.pepperflow.sync.login(email.trim(), password)
          : await window.pepperflow.sync.register(
              email.trim(),
              password,
              displayName.trim() || undefined
            )

      if (!ok) {
        setError(
          mode === 'login'
            ? 'Login failed. Check email, password, and that the sync server is running.'
            : 'Registration failed. Email may already be in use, or the server is unreachable.'
        )
        return
      }

      setPassword('')
      setMessage(mode === 'login' ? 'Signed in. Sync is active.' : 'Account created. Sync is active.')
      await refreshStatus()
    } catch {
      setError('Could not reach the sync server. Is it running on http://127.0.0.1:4000?')
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async () => {
    clearFeedback()
    setBusy(true)
    setMessage('Opening Google sign-in in your browser…')
    try {
      const ok = await window.pepperflow.sync.loginGoogle()
      if (!ok) {
        setError(
          'Google sign-in failed or timed out. Configure GOOGLE_CLIENT_ID/SECRET on the sync server, then try again.'
        )
        setMessage(null)
        return
      }
      setMessage('Signed in with Google. Sync is active.')
      await refreshStatus()
    } catch {
      setError('Google sign-in failed.')
      setMessage(null)
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = async () => {
    clearFeedback()
    setBusy(true)
    try {
      await window.pepperflow.sync.logout()
      setMessage('Signed out. Local data stays on this device.')
      await refreshStatus()
    } finally {
      setBusy(false)
    }
  }

  const handleSyncNow = async () => {
    clearFeedback()
    setBusy(true)
    try {
      // Flush any queued local writes, then pull remote updates
      const pushed = await window.pepperflow.sync.push()
      const result = await window.pepperflow.sync.pull()
      const total = result.tasks + result.agents + result.briefings
      if (pushed > 0 && total > 0) {
        setMessage(
          `Pushed ${pushed} change(s), pulled — tasks: ${result.tasks}, agents: ${result.agents}, briefings: ${result.briefings}`
        )
      } else if (pushed > 0) {
        setMessage(`Pushed ${pushed} local change(s). Up to date from server.`)
      } else if (total === 0) {
        setMessage('Up to date — no new changes from the server.')
      } else {
        setMessage(
          `Pulled updates — tasks: ${result.tasks}, agents: ${result.agents}, briefings: ${result.briefings}`
        )
      }
      await refreshStatus()
    } catch {
      setError('Sync failed. Check that you are signed in and the server is running.')
    } finally {
      setBusy(false)
    }
  }

  const authenticated = status?.authenticated

  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Sync account</h2>

      <div className="rounded-lg border border-border bg-surface-sunken px-4 py-4 space-y-4">
        <div className="flex items-start gap-3">
          {authenticated ? (
            <Cloud size={18} className="text-accent mt-0.5 shrink-0" />
          ) : (
            <CloudOff size={18} className="text-foreground-muted mt-0.5 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-body-sm font-medium text-foreground">
              {authenticated ? 'Connected' : 'Not signed in'}
            </p>
            <p className="text-caption text-foreground-muted mt-0.5">
              {authenticated
                ? `Signed in as ${status?.email ?? 'your account'}. Tasks, agents, and briefings sync across desktop, web, and PWA.`
                : 'Sign in to sync this desktop with web and mobile.'}
            </p>
            {status?.serverUrl && (
              <p className="text-caption text-foreground-muted mt-1 font-mono truncate">
                Server: {status.serverUrl}
              </p>
            )}
            {authenticated && status?.lastSync && (
              <p className="text-caption text-foreground-muted mt-0.5">
                Last sync: {new Date(status.lastSync).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {authenticated ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={handleSyncNow} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Sync now
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} disabled={busy}>
              <LogOut size={14} />
              Sign out
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Button type="button" variant="secondary" size="sm" onClick={handleGoogle} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : null}
              Continue with Google
            </Button>

            <div className="relative py-1 text-center text-caption text-foreground-muted">
              <span className="bg-surface-sunken px-2 relative z-10">or email</span>
              <div className="absolute inset-x-0 top-1/2 border-t border-border" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    clearFeedback()
                  }}
                  className={`text-body-sm px-2 py-1 rounded ${
                    mode === 'login'
                      ? 'bg-accent/10 text-foreground font-medium'
                      : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register')
                    clearFeedback()
                  }}
                  className={`text-body-sm px-2 py-1 rounded ${
                    mode === 'register'
                      ? 'bg-accent/10 text-foreground font-medium'
                      : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  Create account
                </button>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="text-caption text-foreground-muted block mb-1">Display name</label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Optional"
                    autoComplete="name"
                    disabled={busy}
                  />
                </div>
              )}

              <div>
                <label className="text-caption text-foreground-muted block mb-1">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={busy}
                />
              </div>

              <div>
                <label className="text-caption text-foreground-muted block mb-1">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={8}
                  disabled={busy}
                />
              </div>

              <Button type="submit" size="sm" disabled={busy || !email.trim() || password.length < 8}>
                {busy ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : mode === 'login' ? (
                  <LogIn size={14} />
                ) : (
                  <UserPlus size={14} />
                )}
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </Button>

              <p className="text-caption text-foreground-muted">
                Test account after seeding the server: demo@pepperflow.local / demo1234
              </p>
            </form>
          </div>
        )}

        {message && <p className="text-caption text-foreground">{message}</p>}
        {error && <p className="text-caption text-error">{error}</p>}
      </div>
    </section>
  )
}
