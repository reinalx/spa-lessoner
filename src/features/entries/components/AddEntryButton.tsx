import { useCallback, useState } from 'react'
import { Icon } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot, PrepareClass } from '../model/classFieldSlot'
import { useNewEntryShortcut } from '../hooks/useNewEntryShortcut'
import { NewEntrySheet } from './NewEntrySheet'
import styles from './AddEntryButton.module.css'

interface AddEntryButtonProps {
  variant?: 'floating' | 'inline' | 'prominent'
  label?: string
  renderClassField?: ClassFieldSlot
  onSaved?: (entry: Entry) => void
  prepareClass?: PrepareClass
}

export function AddEntryButton({
  variant = 'floating',
  label = 'Añadir entrada',
  renderClassField,
  onSaved,
  prepareClass,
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
          title="Nueva entrada (N)"
          onClick={openSheet}
        >
          <Icon name="add" strokeWidth={2.5} />
          <span aria-hidden="true" className={styles.short}>
            Añadir
          </span>
          <span aria-hidden="true" className={styles.long}>
            Nueva entrada
          </span>
        </button>
      ) : (
        <button
          type="button"
          className={variant === 'prominent' ? styles.prominent : styles.inline}
          onClick={openSheet}
        >
          {variant === 'prominent' && <Icon name="add" size={20} strokeWidth={2.5} />}
          {label}
        </button>
      )}
      <NewEntrySheet
        open={open}
        instant={openedWithKey}
        renderClassField={renderClassField}
        onSaved={onSaved}
        prepareClass={prepareClass}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}
