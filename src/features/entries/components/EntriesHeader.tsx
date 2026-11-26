import type { ReactNode } from 'react'
import { DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import { useEntrySearch } from '../model/entrySearchStore'
import { EntrySearchBar } from './EntrySearchBar'

interface EntriesHeaderProps {
  fallback: ReactNode
  filtersAction: ReactNode
}

export function EntriesHeader({ fallback, filtersAction }: EntriesHeaderProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { open, text } = useEntrySearch()
  const searching = open || text !== ''

  return !desktop && searching ? <EntrySearchBar filtersAction={filtersAction} /> : fallback
}
