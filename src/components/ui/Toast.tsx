import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { X, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react'
import { cn } from '@/lib/cn'

// ─── Toast Store ───────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: string
  type: ToastType
  message: string
  action?: { label: string; onClick: () => void }
  duration?: number // ms, default 5000
}

interface ToastStore {
  toasts: Toast[]
  add: (toast: Omit<Toast, 'id'>) => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  add: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        { ...toast, id: `toast-${Date.now()}-${Math.random().toString(36).slice(2)}` },
      ],
    })),
  dismiss: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}))

/** Convenience function — call from anywhere */
export function toast(type: ToastType, message: string, action?: Toast['action']) {
  useToastStore.getState().add({ type, message, action })
}

// ─── Toast Container ───────────────────────────────────────────────────

const icons: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
}

const iconColors: Record<ToastType, string> = {
  success: 'text-green-500',
  error: 'text-red-500',
  warning: 'text-amber-500',
  info: 'text-blue-500',
}

function ToastItem({ toast: t, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const Icon = icons[t.type]

  useEffect(() => {
    const timer = setTimeout(onDismiss, t.duration || 5000)
    return () => clearTimeout(timer)
  }, [t.duration, onDismiss])

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg border border-border',
        'bg-surface-raised shadow-elevation-2 animate-slide-up',
        'min-w-[280px] max-w-[400px]'
      )}
    >
      <Icon size={18} className={iconColors[t.type]} />
      <span className="flex-1 text-body-sm text-foreground">{t.message}</span>
      {t.action && (
        <button
          onClick={t.action.onClick}
          className="text-body-sm font-medium text-accent hover:text-pepper-600 transition-colors"
        >
          {t.action.label}
        </button>
      )}
      <button
        onClick={onDismiss}
        className="text-foreground-muted hover:text-foreground transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  )
}

/**
 * Renders all active toasts — mount once at app root.
 */
export function ToastContainer() {
  const { toasts, dismiss } = useToastStore()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
      ))}
    </div>
  )
}
