import { useState } from 'react'
import { cn } from '@/lib/cn'

interface AvatarPickerProps {
  value: string
  onChange: (emoji: string) => void
}

const EMOJI_OPTIONS = [
  '🎯', '⚠️', '🧘', '🎪', '🔬', '📊', '🧠', '⚡',
  '🛡️', '🎨', '📝', '💡', '🔥', '🌊', '🏗️', '🎭',
  '🤖', '👁️', '🧭', '⏰', '🎓', '💪', '🌟', '🔧',
]

/**
 * Grid popup for picking an emoji avatar.
 */
export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-12 h-12 rounded-lg border border-border bg-surface-raised flex items-center justify-center text-2xl hover:border-accent transition-colors"
      >
        {value || '🤖'}
      </button>

      {/* Dropdown */}
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-14 left-0 z-20 bg-surface-raised border border-border rounded-lg shadow-elevation-2 p-2 grid grid-cols-6 gap-1 animate-fade-in">
            {EMOJI_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  onChange(emoji)
                  setOpen(false)
                }}
                className={cn(
                  'w-8 h-8 rounded flex items-center justify-center text-lg hover:bg-surface-sunken transition-colors',
                  value === emoji && 'bg-accent/10 ring-1 ring-accent'
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
