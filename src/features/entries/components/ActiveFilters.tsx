import { useId } from 'react'
import { Icon } from '@/shared/ui'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import { entryCountLabel } from '../model/entryFilterLabels'
import { activeFilters, type EntryFilterKey } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import { FilterValue } from './FilterValue'
import styles from './ActiveFilters.module.css'

interface ActiveFiltersProps {
  classFilter: ClassFilterSlot
  count: number | undefined
}

export function ActiveFilters({ classFilter, count }: ActiveFiltersProps) {
  const { filters, clear } = useEntryFilters()
  const active = activeFilters(filters)
  if (!active.length) return null

  return (
    <div className={styles.activeFilters}>
      <div role="group" aria-label="Filtros activos" className={styles.chips}>
        {active.map((key) => (
          <ActiveChip key={key} filterKey={key} classFilter={classFilter} />
        ))}
      </div>
      <div className={styles.summary}>
        <span role="status" className={styles.count}>
          {count !== undefined && entryCountLabel(count)}
        </span>
        <button type="button" className={styles.clear} onClick={clear}>
          Quitar filtros
        </button>
      </div>
    </div>
  )
}

function ActiveChip({
  filterKey,
  classFilter,
}: {
  filterKey: EntryFilterKey
  classFilter: ClassFilterSlot
}) {
  const { filters, remove } = useEntryFilters()
  const id = useId()

  return (
    <span className={styles.chip}>
      <span id={`${id}-value`}>
        <FilterValue filterKey={filterKey} filters={filters} classFilter={classFilter} />
      </span>
      <span id={`${id}-remove`} hidden>
        Quitar filtro
      </span>
      <button
        type="button"
        className={styles.remove}
        aria-labelledby={`${id}-remove ${id}-value`}
        onClick={() => {
          remove(filterKey)
        }}
      >
        <Icon name="close" size={14} strokeWidth={2.5} />
      </button>
    </span>
  )
}
