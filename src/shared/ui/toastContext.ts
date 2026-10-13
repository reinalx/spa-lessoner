import { createContext, useContext } from 'react'

export type ToastTone = 'neutral' | 'success' | 'error'

export interface ToastOptions {
  message: string
  tone?: ToastTone
  action?: { label: string; onClick: () => void }
  /** Milliseconds before it disappears. */
  duration?: number
  /** Stays until its action is used (ignores `duration`). */
  persistent?: boolean
}

export interface ToastApi {
  show: (options: ToastOptions) => void
}

export const ToastContext = createContext<ToastApi | null>(null)

/** Shows short notices, optionally with an action such as "Deshacer". */
export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (!api) {
    throw new Error('useToast must be used inside <ToastProvider>')
  }
  return api
}
