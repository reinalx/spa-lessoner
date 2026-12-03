import { useState } from 'react'
import { EXIT_MS, Icon, usePresence } from '@/shared/ui'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import { filtersButtonLabel } from '../model/entryFilterLabels'
import { activeFilters } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import { EntryFiltersSheet } from './EntryFiltersSheet'
import styles from './EntryFiltersButton.module.css'

export function EntryFiltersButton({ classFilter }: { classFilter: ClassFilterSlot }) {
  const { filters } = useEntryFilters()
  const [open, setOpen] = useState(false)
  const shown = usePresence(open, EXIT_MS.sheet)
  const active = activeFilters(filters).length

  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label={filtersButtonLabel(active)}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true)
        }}
      >
        <Icon name="filter" size={22} />
        {active > 0 && (
          <span className={styles.badge} aria-hidden="true">
            {active}
          </span>
        )}
      </button>
      {shown && (
        <EntryFiltersSheet
          open={open}
          classFilter={classFilter}
          onClose={() => {
            setOpen(false)
          }}
        />
      )}
    </>
  )
}
