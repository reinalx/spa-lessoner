import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { Entry } from '../api/entriesApi'
import { listEntries } from '../api/entriesApi'
import { entryListQuery, nextEntryPage } from '../model/entryList'
import { oldestFirst, PENDING_PAGE_SIZE, pendingListKey } from '../model/pendingEntries'

export interface PendingEntries {
  status: 'loading' | 'error' | 'ready'
  entries: Entry[]
  retry: () => void
  refresh: () => Promise<unknown>
}

export function usePendingEntries(): PendingEntries {
  const query = useInfiniteQuery({
    queryKey: pendingListKey,
    queryFn: ({ pageParam }) =>
      listEntries(entryListQuery({ pending: true }, pageParam, PENDING_PAGE_SIZE)),
    initialPageParam: 0,
    getNextPageParam: nextEntryPage,
    staleTime: 30_000,
  })
  const { hasNextPage, isFetchingNextPage, isError, fetchNextPage, refetch } = query

  useEffect(() => {
    if (hasNextPage && !isFetchingNextPage && !isError) void fetchNextPage()
  }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage])

  const retry = () => {
    void (isError && hasNextPage ? fetchNextPage() : refetch())
  }
  const entries = query.data ? oldestFirst(query.data.pages) : []
  if (isError) return { status: 'error', entries, retry, refresh: refetch }
  if (!query.data || hasNextPage) return { status: 'loading', entries, retry, refresh: refetch }
  return { status: 'ready', entries, retry, refresh: refetch }
}
