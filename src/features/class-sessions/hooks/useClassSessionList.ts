import { useInfiniteQuery } from '@tanstack/react-query'
import { listClassSessions } from '../api/classSessionsApi'
import { classSessionListKey, nextPageNumber, PAGE_SIZE } from '../model/classSessionList'
import { deviceTimeZone } from '../model/time'

export function useClassSessionList() {
  const timeZone = deviceTimeZone()

  return useInfiniteQuery({
    queryKey: classSessionListKey(timeZone, PAGE_SIZE),
    queryFn: ({ pageParam }) => listClassSessions({ timeZone, page: pageParam, size: PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: nextPageNumber,
    staleTime: 30_000,
    meta: { dependsOn: ['entries'] },
  })
}
