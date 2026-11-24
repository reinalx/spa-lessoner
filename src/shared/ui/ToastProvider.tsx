import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import { ToastContext, type ToastApi, type ToastOptions } from './toastContext'
import styles from './Toast.module.css'

const DEFAULT_DURATION = 5000

interface ShownToast extends ToastOptions {
  id: number
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ShownToast[]>([])
  const nextId = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      show: (options) => {
        const id = nextId.current++
        setToasts((current) => [...current, { ...options, id }])
        if (!options.persistent) {
          setTimeout(() => {
            dismiss(id)
          }, options.duration ?? DEFAULT_DURATION)
        }
      },
    }),
    [dismiss],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.region} role="status" aria-live="polite">
        {toasts.map(({ id, message, tone = 'neutral', icon, action }) => (
          <div key={id} className={cx(styles.toast, styles[tone])}>
            <span className={styles.message}>
              {icon && <Icon name={icon} size={18} strokeWidth={2.4} />}
              {message}
            </span>
            {action && (
              <button
                type="button"
                className={styles.action}
                onClick={() => {
                  action.onClick()
                  dismiss(id)
                }}
              >
                {action.label === 'Deshacer' && <Icon name="undo" size={18} />}
                {action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
