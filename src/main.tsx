import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ErrorBoundary } from '@/components/common'
import './styles/globals.css'

const el = document.getElementById('root')

function showBootError(err: unknown) {
  const message = err instanceof Error ? `${err.name}: ${err.message}\n${err.stack ?? ''}` : String(err)
  console.error('[boot]', err)
  if (el) {
    el.innerHTML = `<pre style="padding:16px;color:#b91c1c;white-space:pre-wrap;font:12px/1.4 ui-monospace,monospace">${message.replace(/</g, '&lt;')}</pre>`
  }
}

window.addEventListener('error', (e) => showBootError(e.error ?? e.message))
window.addEventListener('unhandledrejection', (e) => showBootError(e.reason))

try {
  if (!el) throw new Error('#root element missing')
  el.textContent = 'Loading Pineapple...'
  createRoot(el).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  )
} catch (err) {
  showBootError(err)
}
