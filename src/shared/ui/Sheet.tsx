import { useId, useRef, useState, type ReactNode } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import { EXIT_MS } from './motion'
import { useModalDialog } from './useModalDialog'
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
  closeTitle?: string
  compact?: boolean
  instant?: boolean
  footer?: ReactNode
  alert?: { describedBy: string }
  className?: string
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
  closeTitle,
  compact = false,
  instant = false,
  footer,
  alert,
  className,
  children,
}: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const closing = useModalDialog(dialogRef, open, EXIT_MS.sheet)
  // Some parents render the content only while open: what was shown stays while the sheet leaves.
  const [openChildren, setOpenChildren] = useState(children)
  if (open && openChildren !== children) setOpenChildren(children)

  return (
    <dialog
      ref={dialogRef}
      className={cx(
        styles.sheet,
        size === 'full' && styles.full,
        size === 'wide' && styles.wide,
        size === 'tall' && styles.tall,
        compact && styles.compact,
        footer !== undefined && styles.withFooter,
        className,
      )}
      aria-labelledby={titleId}
      role={alert && 'alertdialog'}
      aria-describedby={alert?.describedBy}
      data-closing={closing || undefined}
      data-instant={instant || undefined}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        // A click on the dialog box itself (not its content) is a click on the backdrop.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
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
                title={closeTitle}
                onClick={onClose}
              >
                <Icon name="close" />
              </button>
            )}
          </div>
          {headerNote}
        </header>
        <div className={styles.body}>{closing ? openChildren : children}</div>
      </div>
      {footer !== undefined && <footer className={styles.footer}>{footer}</footer>}
    </dialog>
  )
}
