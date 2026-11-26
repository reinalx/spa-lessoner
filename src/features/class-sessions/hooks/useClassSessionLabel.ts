import { useQueryClient, type InfiniteData, type QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/ApiError'
import type { ClassSessionPage, ClassSessionSummary } from '../api/classSessionsApi'
import { activeClassSessionKey, classSessionsKey, type ClassSession } from '../model/classSession'
import { classSessionSummaryKey } from '../model/classSessionSummary'
import { useClassSessionSummary } from './useClassSessionSummary'

export function cachedSession(queryClient: QueryClient, id: string): ClassSession | undefined {
  const active = queryClient.getQueryData<ClassSession | null>(activeClassSessionKey)
  if (active?.id === id) return active

  const listed = queryClient
    .getQueriesData<InfiniteData<ClassSessionPage>>({ queryKey: [...classSessionsKey, 'list'] })
    .flatMap(([, data]) => data?.pages ?? [])
    .flatMap((page) => page.items)
    .find(({ session }) => session.id === id)
  if (listed) return listed.session

  return queryClient.getQueryData<ClassSessionSummary>(classSessionSummaryKey(id))?.session
}

export function useClassSessionLabel(id: string | null) {
  const queryClient = useQueryClient()
  const cached = id === null ? undefined : cachedSession(queryClient, id)
  const summary = useClassSessionSummary(id ?? '', { enabled: id !== null && !cached })

  return {
    session: cached ?? summary.data?.session,
    loading: summary.isLoading,
    failed: summary.isError,
    missing: summary.error instanceof ApiError && summary.error.status === 404,
  }
}
