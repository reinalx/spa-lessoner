import { useNavigate } from 'react-router'
import { NO_FILTERS } from '../model/entryFilters'
import { useEntryFilters } from '../model/entryFiltersStore'
import { resetEntrySearch } from '../model/entrySearchStore'

export function useOpenEntriesInPeriod() {
  const { apply } = useEntryFilters()
  const navigate = useNavigate()

  return ({ from, to }: { from: string; to: string }) => {
    apply({ ...NO_FILTERS, period: { preset: 'custom', from, to } })
    resetEntrySearch()
    void navigate('/')
  }
}
