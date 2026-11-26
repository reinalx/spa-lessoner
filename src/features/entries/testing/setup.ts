import { afterEach } from 'vitest'
import { resetEntryFilters } from '../model/entryFiltersStore'
import { resetEntrySearch } from '../model/entrySearchStore'

afterEach(() => {
  resetEntryFilters()
  resetEntrySearch()
})
