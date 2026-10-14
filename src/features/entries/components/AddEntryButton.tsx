import { useCallback, useState } from 'react'
import { Icon } from '@/shared/ui'
import { useNewEntryShortcut } from '../hooks/useNewEntryShortcut'
import { NewEntrySheet } from './NewEntrySheet'
import styles from './AddEntryButton.module.css'

export function AddEntryButton() {
  const [open, setOpen] = useState(false)
  const openSheet = useCallback(() => {
    setOpen(true)
  }, [])
  useNewEntryShortcut(openSheet)

  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label="Nueva entrada"
        aria-keyshortcuts="N"
        onClick={openSheet}
      >
        <Icon name="add" strokeWidth={2.5} />
        <span aria-hidden="true" className={styles.short}>
          Añadir
        </span>
        <span aria-hidden="true" className={styles.long}>
          Nueva entrada
        </span>
        <kbd aria-hidden="true" className={styles.key}>
          N
        </kbd>
      </button>
      <NewEntrySheet
        open={open}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}
