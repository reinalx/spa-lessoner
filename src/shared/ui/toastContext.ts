import { createContext, useContext } from 'react'
import type { IconName } from './Icon'

export type ToastTone = 'neutral' | 'success' | 'error'

export interface ToastOptions {
  key?: string
  message: string
  tone?: ToastTone
  icon?: IconName
  action?: { label: string; onClick: () => void }
  duration?: number
  persistent?: boolean
}

export interface ToastApi {
  show: (options: ToastOptions) => void
}

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast(): ToastApi {
  const api = useContext(ToastContext)
  if (!api) {
    throw new Error('useToast must be used inside <ToastProvider>')
  }
  return api
}
