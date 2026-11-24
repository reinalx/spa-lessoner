import { Icon, MenuItem } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { useDeleteEntry } from '../hooks/useDeleteEntry'
import styles from './DeleteEntryMenuItem.module.css'

interface DeleteEntryMenuItemProps {
  entry: Entry
  desktop: boolean
  close: () => void
}

export function DeleteEntryMenuItem({ entry, desktop, close }: DeleteEntryMenuItemProps) {
  const deleteEntry = useDeleteEntry()

  return (
    <MenuItem
      tone="danger"
      icon={desktop ? null : <Icon name="trash" size={20} />}
      label="Eliminar entrada"
      aria-keyshortcuts={desktop ? 'Delete' : undefined}
      trailing={
        desktop && (
          <kbd className={styles.key} aria-hidden="true">
            Supr
          </kbd>
        )
      }
      onClick={() => {
        close()
        deleteEntry(entry)
      }}
    />
  )
}
