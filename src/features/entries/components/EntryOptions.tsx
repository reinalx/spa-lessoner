import { useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { DESKTOP_QUERY, Icon, Menu, MenuItem, useMediaQuery } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { DeleteEntryMenuItem } from './DeleteEntryMenuItem'
import { EditEntrySheet } from './EditEntrySheet'

interface EntryOptionsProps {
  entry: Entry
  renderClassField?: ClassFieldSlot
  children?: (close: () => void) => ReactNode
}

export function EntryOptions({ entry, renderClassField, children }: EntryOptionsProps) {
  const [editing, setEditing] = useState(false)
  const desktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <>
      <Menu label="Opciones de la entrada" icon={<Icon name="more" size={20} strokeWidth={3} />}>
        {(close) => (
          <>
            <MenuItem
              icon={desktop ? null : <Icon name="edit" size={20} />}
              label="Editar entrada"
              onClick={() => {
                close()
                setEditing(true)
              }}
            />
            <DeleteEntryMenuItem entry={entry} desktop={desktop} close={close} />
            {children?.(close)}
          </>
        )}
      </Menu>
      {/* In the body so the dialog does not inherit the styles of the table cell or card. */}
      {editing &&
        createPortal(
          <EditEntrySheet
            entry={entry}
            renderClassField={renderClassField}
            onClose={() => {
              setEditing(false)
            }}
          />,
          document.body,
        )}
    </>
  )
}
