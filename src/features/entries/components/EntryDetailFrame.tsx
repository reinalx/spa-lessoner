import { useEffect, useRef, type ReactNode } from 'react'
import { useMediaQuery, useSwipeToClose } from '@/shared/ui'
import { SPLIT_VIEW_QUERY } from '../model/splitView'
import styles from './EntryDetail.module.css'

interface EntryDetailFrameProps {
  desktop: boolean
  label: string
  entryId: string
  onClose: () => void
  children: ReactNode
}

export function EntryDetailFrame({ desktop, ...props }: EntryDetailFrameProps) {
  return desktop ? <EntryDetailPanel {...props} /> : <EntryDetailSheet {...props} />
}

function EntryDetailSheet({ label, onClose, children }: Omit<EntryDetailFrameProps, 'desktop'>) {
  const dialog = useRef<HTMLDialogElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const swipe = useSwipeToClose(sheet, onClose)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      data-entry-detail=""
      className={styles.dialog}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div ref={sheet} className={styles.sheet} {...swipe}>
        <div className={styles.handleArea} data-swipe-area="">
          <div className={styles.handle} aria-hidden="true" />
        </div>
        <div className={styles.frame}>{children}</div>
      </div>
    </dialog>
  )
}

function EntryDetailPanel({
  label,
  entryId,
  onClose,
  children,
}: Omit<EntryDetailFrameProps, 'desktop'>) {
  const panel = useRef<HTMLElement>(null)
  const lastEntryId = useRef(entryId)
  const split = useMediaQuery(SPLIT_VIEW_QUERY)

  useEffect(() => {
    lastEntryId.current = entryId
  })

  useEffect(() => {
    const element = panel.current
    element?.focus()
    return () => {
      const insideOrNowhere = !document.activeElement || document.activeElement === document.body
      const row = document.querySelector<HTMLElement>(`a[href$="/entradas/${lastEntryId.current}"]`)
      if (insideOrNowhere || element?.contains(document.activeElement)) row?.focus()
    }
  }, [])

  return (
    <>
      {!split && <div className={styles.scrim} aria-hidden="true" onClick={onClose} />}
      <aside
        ref={panel}
        role="dialog"
        aria-modal={!split}
        aria-label={label}
        tabIndex={-1}
        className={styles.panel}
      >
        <div className={styles.frame}>{children}</div>
      </aside>
    </>
  )
}
