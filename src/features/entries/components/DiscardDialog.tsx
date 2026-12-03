import { useEffect, useRef, type ReactNode } from 'react'
import { Button, Dialog } from '@/shared/ui'
import styles from './EntryDetail.module.css'

const TITLE = '¿Descartar los cambios?'
const TEXT = 'Lo que has cambiado en esta entrada no se ha guardado.'

interface DiscardDialogProps {
  open: boolean
  insidePanel: boolean
  onKeepEditing: () => void
  onDiscard: () => void
}

export function DiscardDialog({ open, insidePanel, onKeepEditing, onDiscard }: DiscardDialogProps) {
  const actions = (
    <div className={styles.discardActions}>
      <Button variant="secondary" onClick={onKeepEditing}>
        Seguir editando
      </Button>
      <Button variant="danger" onClick={onDiscard}>
        Descartar
      </Button>
    </div>
  )

  if (!insidePanel) {
    return (
      <Dialog open={open} onCancel={onKeepEditing} title={TITLE} description={TEXT}>
        {actions}
      </Dialog>
    )
  }
  return <PanelDiscard closing={!open}>{actions}</PanelDiscard>
}

function PanelDiscard({ closing, children }: { closing: boolean; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null)

  useEffect(() => {
    card.current?.querySelector('button')?.focus()
  }, [])

  const keepFocusInside = (event: React.KeyboardEvent) => {
    if (event.key !== 'Tab') return
    const buttons = Array.from(card.current?.querySelectorAll('button') ?? [])
    const first = buttons[0]
    const last = buttons.at(-1)
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <div className={styles.discardScrim} data-closing={closing || undefined} inert={closing}>
      <div
        ref={card}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="discard-title"
        aria-describedby="discard-text"
        className={styles.discardCard}
        onKeyDown={keepFocusInside}
      >
        <h2 id="discard-title" className={styles.discardTitle}>
          {TITLE}
        </h2>
        <p id="discard-text" className={styles.discardText}>
          {TEXT}
        </p>
        {children}
      </div>
    </div>
  )
}
