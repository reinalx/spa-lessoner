import { useNavigate } from 'react-router'
import type { EntryType } from '../api/entriesApi'
import { NO_FILTERS } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import { resetEntrySearch } from '../model/entrySearchStore'

export function useOpenEntriesInPeriod() {
  const { apply } = useEntryFilters()
  const navigate = useNavigate()

  return (
    { from, to }: { from: string; to: string },
    narrowedBy?: { type?: EntryType; tagIds?: readonly string[] },
  ) => {
    apply({ ...NO_FILTERS, ...narrowedBy, period: { preset: 'custom', from, to } })
    resetEntrySearch()
    void navigate('/')
  }
}
