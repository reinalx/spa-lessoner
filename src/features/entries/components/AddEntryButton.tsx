import { useState } from 'react'
import { Icon } from '@/shared/ui'
import { NewEntrySheet } from './NewEntrySheet'
import styles from './AddEntryButton.module.css'

export function AddEntryButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label="Nueva entrada"
        onClick={() => {
          setOpen(true)
        }}
      >
        <Icon name="add" strokeWidth={2.5} />
        <span aria-hidden="true" className={styles.short}>
          Añadir
        </span>
        <span aria-hidden="true" className={styles.long}>
          Nueva entrada
        </span>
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
