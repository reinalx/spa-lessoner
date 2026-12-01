import { useEffect, useId, useRef, type ReactNode } from 'react'
import { EXIT_MS } from './motion'
import { useModalDialog } from './useModalDialog'
import styles from './Dialog.module.css'

interface DialogProps {
  open: boolean
  onCancel: () => void
  title: string
  description: string
  notice?: ReactNode
  children: ReactNode
}

export function Dialog({ open, onCancel, title, description, notice, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  const closing = useModalDialog(dialogRef, open, EXIT_MS.dialog)

  useEffect(() => {
    if (open) actionsRef.current?.querySelector('button')?.focus()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-closing={closing || undefined}
      onCancel={(event) => {
        event.preventDefault()
        onCancel()
      }}
    >
      <div className={styles.content}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
        {notice}
        <div ref={actionsRef} className={styles.actions}>
          {children}
        </div>
      </div>
    </dialog>
  )
}
