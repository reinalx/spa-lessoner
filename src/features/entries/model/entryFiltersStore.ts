import { useSyncExternalStore } from 'react'
import { NO_FILTERS, withoutFilter, type EntryFilterKey, type EntryFilters } from './entryFilters'

// In memory on purpose: the filters survive moving around the app but not a reload.
let applied: EntryFilters = NO_FILTERS
const listeners = new Set<() => void>()

function set(next: EntryFilters) {
  applied = next
  listeners.forEach((listener) => {
    listener()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const actions = {
  apply: (filters: EntryFilters) => {
    set(filters)
  },
  remove: (key: EntryFilterKey) => {
    set(withoutFilter(applied, key))
  },
  clear: () => {
    set(NO_FILTERS)
  },
}

export function useEntryFilters() {
  const filters = useSyncExternalStore(subscribe, () => applied)
  return { filters, ...actions }
}

export function resetEntryFilters() {
  applied = NO_FILTERS
}
