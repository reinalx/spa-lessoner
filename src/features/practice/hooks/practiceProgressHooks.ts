import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { deviceTimeZone } from '@/shared/format/deviceDate'
import {
  getPracticeProgress,
  listPastTests,
  listPracticeEntries,
  type PracticeEntryFilter,
} from '../api/practiceProgressApi'

const nextPage = ({ page, totalPages }: { page: number; totalPages: number }) =>
  page + 1 < totalPages ? page + 1 : undefined

export function usePracticeProgress() {
  return useQuery({
    queryKey: ['practice', 'progress'],
    queryFn: getPracticeProgress,
    meta: { dependsOn: ['entries'] },
    staleTime: 30_000,
    refetchOnMount: 'always',
  })
}

export function usePastTests() {
  const timeZone = deviceTimeZone()

  return useInfiniteQuery({
    queryKey: ['practice', 'past-tests', timeZone],
    queryFn: ({ pageParam }) => listPastTests(timeZone, pageParam),
    initialPageParam: 0,
    getNextPageParam: nextPage,
    meta: { dependsOn: ['entries'] },
    staleTime: 30_000,
  })
}

export function usePracticeEntries(filter: PracticeEntryFilter) {
  return useInfiniteQuery({
    queryKey: ['practice', 'entries', filter],
    queryFn: ({ pageParam }) => listPracticeEntries(filter, pageParam),
    initialPageParam: 0,
    getNextPageParam: nextPage,
    meta: { dependsOn: ['entries'] },
    staleTime: 30_000,
  })
}
