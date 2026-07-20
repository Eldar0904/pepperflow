const shortcuts = [
  { keys: ['Ctrl', '1–5'], action: 'Switch feature tabs' },
  { keys: ['Ctrl', 'N'], action: 'New task' },
  { keys: ['Ctrl', '/'], action: 'Focus chat input' },
  { keys: ['Ctrl', 'B'], action: 'View briefing' },
  { keys: ['Ctrl', ','], action: 'Open settings' },
  { keys: ['N'], action: 'New task (when not typing)' },
  { keys: ['Esc'], action: 'Close modal / panel' },
  { keys: ['Enter'], action: 'Send chat message' },
  { keys: ['Shift', 'Enter'], action: 'New line in chat' },
]

export function KeyboardShortcuts() {
  return (
    <section>
      <h2 className="text-heading-md text-foreground mb-4">Keyboard Shortcuts</h2>
      <div className="space-y-2">
        {shortcuts.map(({ keys, action }) => (
          <div key={action} className="flex items-center justify-between py-1">
            <span className="text-body-sm text-foreground-muted">{action}</span>
            <div className="flex items-center gap-1">
              {keys.map((key, i) => (
                <span key={i}>
                  <kbd className="px-1.5 py-0.5 rounded bg-surface-sunken border border-border text-caption font-mono">
                    {key}
                  </kbd>
                  {i < keys.length - 1 && (
                    <span className="text-caption text-foreground-muted mx-0.5">+</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
