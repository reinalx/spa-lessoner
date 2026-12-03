import { useState } from 'react'
import { createPortal } from 'react-dom'
import { EXIT_MS, Icon, usePresence } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { EditEntrySheet } from './EditEntrySheet'
import styles from './EditEntryButton.module.css'

interface EditEntryButtonProps {
  entry: Entry
  variant?: 'edit' | 'complete'
  renderClassField?: ClassFieldSlot
  onMoved?: (saved: Entry, movedFrom: string | null) => void
}

export function EditEntryButton({
  entry,
  variant = 'edit',
  renderClassField,
  onMoved,
}: EditEntryButtonProps) {
  const [open, setOpen] = useState(false)
  const shown = usePresence(open, EXIT_MS.sheet)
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
      {shown &&
        createPortal(
          <EditEntrySheet
            open={open}
            entry={entry}
            mode={completing ? 'complete' : 'edit'}
            renderClassField={renderClassField}
            onMoved={onMoved}
            onClose={() => {
              setOpen(false)
            }}
          />,
          document.body,
        )}
    </>
  )
}
