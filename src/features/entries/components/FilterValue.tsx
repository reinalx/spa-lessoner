import { useTags } from '@/features/tags'
import type { ClassFilterSlot } from '../model/classFilterSlot'
import {
  ENTRY_TYPE_LABELS,
  PENDING_LABEL,
  periodLabel,
  tagsLabel,
} from '../model/entryFilterLabels'
import type { EntryFilterKey, EntryFilters } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'

interface FilterValueProps {
  filterKey: EntryFilterKey
  filters: EntryFilters
  classFilter: ClassFilterSlot
}

export function FilterValue({ filterKey, filters, classFilter }: FilterValueProps) {
  const { data: catalog = [] } = useTags()
  const { remove } = useEntryFilters()

  switch (filterKey) {
    case 'period':
      return filters.period && periodLabel(filters.period)
    case 'type':
      return filters.type && ENTRY_TYPE_LABELS[filters.type]
    case 'tags':
      return tagsLabel(filters.tagIds, catalog)
    case 'classSession':
      return (
        filters.classSession &&
        classFilter.value({
          value: filters.classSession,
          onMissing: () => {
            remove('classSession')
          },
        })
      )
    case 'pending':
      return PENDING_LABEL
  }
}
