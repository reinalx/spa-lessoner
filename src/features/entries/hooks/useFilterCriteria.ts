import { useMemo } from 'react'
import { deviceTimeZone, toCriteria, type EntryFilters } from '../model/entryFilters'

export function useFilterCriteria(filters: EntryFilters) {
  const today = new Date().toDateString()
  // eslint-disable-next-line react-hooks/exhaustive-deps -- recomputed each day so that the shortcuts follow the calendar
  return useMemo(() => toCriteria(filters, new Date(), deviceTimeZone()), [filters, today])
}
