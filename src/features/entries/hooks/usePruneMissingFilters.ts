import { useEffect } from 'react'
import { useTags } from '@/features/tags'
import { tagChoices } from '../model/entryFilterLabels'
import { useEntryFilters } from '../model/entryFiltersStore'

export function usePruneMissingFilters() {
  const { data: catalog } = useTags()
  const { filters, apply } = useEntryFilters()

  useEffect(() => {
    if (!catalog) return
    const kept = filters.tagIds.filter((id) => tagChoices(catalog).some((tag) => tag.id === id))
    if (kept.length !== filters.tagIds.length) apply({ ...filters, tagIds: kept })
  }, [catalog, filters, apply])
}
