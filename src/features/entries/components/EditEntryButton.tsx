import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { EditEntrySheet } from './EditEntrySheet'
import styles from './EditEntryButton.module.css'

interface EditEntryButtonProps {
  entry: Entry
  variant?: 'edit' | 'complete'
}

export function EditEntryButton({ entry, variant = 'edit' }: EditEntryButtonProps) {
  const [open, setOpen] = useState(false)
  const completing = variant === 'complete'

  return (
    <>
      {completing ? (
        <button
          type="button"
          className={styles.complete}
          onClick={() => {
            setOpen(true)
          }}
        >
          Completar
        </button>
      ) : (
        <button
          type="button"
          className={styles.edit}
          aria-label="Editar entrada"
          onClick={() => {
            setOpen(true)
          }}
        >
          <Icon name="edit" size={20} />
        </button>
      )}
      {/* In the body so the dialog does not inherit the styles of the table cell or card. */}
      {open &&
        createPortal(
          <EditEntrySheet
            entry={entry}
            mode={completing ? 'complete' : 'edit'}
            onClose={() => {
              setOpen(false)
            }}
          />,
          document.body,
        )}
    </>
  )
}
