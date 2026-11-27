import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import styles from './Sheet.module.css'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  size?: 'default' | 'full' | 'wide' | 'tall'
  headerAside?: ReactNode
  headerNote?: ReactNode
  showClose?: boolean
  closeLabel?: string
  compact?: boolean
  footer?: ReactNode
  children: ReactNode
}

export function Sheet({
  open,
  onClose,
  title,
  size = 'default',
  headerAside,
  headerNote,
  showClose = true,
  closeLabel = 'Cerrar',
  compact = false,
  footer,
  children,
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      className={cx(
        styles.sheet,
        size === 'full' && styles.full,
        size === 'wide' && styles.wide,
        size === 'tall' && styles.tall,
        compact && styles.compact,
      )}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // A click on the dialog box itself (not its content) is a click on the backdrop.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={cx(styles.content, footer !== undefined && styles.scrolling)}>
        <div className={styles.handle} aria-hidden="true" />
        <header className={styles.header}>
          <div className={styles.headerRow}>
            <h2 id={titleId} className={styles.title}>
              {title}
            </h2>
            {headerAside}
            {showClose && (
              <button
                type="button"
                className={styles.close}
                aria-label={closeLabel}
                onClick={onClose}
              >
                <Icon name="close" />
              </button>
            )}
          </div>
          {headerNote}
        </header>
        {children}
      </div>
      {footer !== undefined && <footer className={styles.footer}>{footer}</footer>}
    </dialog>
  )
}
