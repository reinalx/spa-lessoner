import { useCallback, useState } from 'react'
import { Icon } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { useNewEntryShortcut } from '../hooks/useNewEntryShortcut'
import { NewEntrySheet } from './NewEntrySheet'
import styles from './AddEntryButton.module.css'

interface AddEntryButtonProps {
  variant?: 'floating' | 'inline'
  renderClassField?: ClassFieldSlot
  onSaved?: (entry: Entry) => void
}

export function AddEntryButton({
  variant = 'floating',
  renderClassField,
  onSaved,
}: AddEntryButtonProps) {
  const [open, setOpen] = useState(false)
  const [openedWithKey, setOpenedWithKey] = useState(false)
  const openSheet = () => {
    setOpenedWithKey(false)
    setOpen(true)
  }
  const openWithKey = useCallback(() => {
    setOpenedWithKey(true)
    setOpen(true)
  }, [])
  const floating = variant === 'floating'
  useNewEntryShortcut(openWithKey, floating)

  return (
    <>
      {floating ? (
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
      ) : (
        <button type="button" className={styles.inline} onClick={openSheet}>
          Añadir entrada
        </button>
      )}
      <NewEntrySheet
        open={open}
        instant={openedWithKey}
        renderClassField={renderClassField}
        onSaved={onSaved}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}
