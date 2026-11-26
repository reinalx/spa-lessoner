import { afterEach } from 'vitest'
import { resetEntryFilters } from '../model/entryFiltersStore'

afterEach(() => {
  resetEntryFilters()
})
