import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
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
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach(clearTimeout)
    }
  }, [])

  const api = useMemo<ToastApi>(
    () => ({
      show: (options) => {
        const id = nextId.current++
        const toast = { ...options, id }
        setToasts((current) => {
          const replaced = options.key
            ? current.find((shown) => shown.key === options.key)
            : undefined
          if (!replaced) return [...current, toast]
          clearTimeout(timers.current.get(replaced.id))
          timers.current.delete(replaced.id)
          return current.map((shown) => (shown === replaced ? toast : shown))
        })
        if (!options.persistent) {
          timers.current.set(
            id,
            setTimeout(() => {
              dismiss(id)
            }, options.duration ?? DEFAULT_DURATION),
          )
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
          <div
            key={id}
            className={cx(styles.toast, styles[tone])}
            role={tone === 'error' ? 'alert' : undefined}
          >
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
