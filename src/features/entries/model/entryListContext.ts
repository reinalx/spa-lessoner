import type { InfiniteData } from '@tanstack/react-query'
import { useOutletContext } from 'react-router'
import type { Entry, EntryPage } from '../api/entriesApi'

export interface EntryListContext {
  entries: readonly Entry[]
  hasNextPage: boolean
  fetchNextPage: () => Promise<{ data?: InfiniteData<EntryPage> }>
}

const NO_LIST: EntryListContext = {
  entries: [],
  hasNextPage: false,
  fetchNextPage: () => Promise.resolve({}),
}

export function useEntryListContext(): EntryListContext {
  return useOutletContext<EntryListContext | undefined>() ?? NO_LIST
}
