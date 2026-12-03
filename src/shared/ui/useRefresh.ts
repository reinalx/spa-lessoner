import { useCallback, useRef, useState } from 'react'

const MIN_REFRESH_MS = 500

export function useRefresh(refetch: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false)
  const running = useRef(false)

  const refresh = useCallback(async () => {
    if (running.current) return
    running.current = true
    setRefreshing(true)
    try {
      await Promise.all([refetch(), new Promise((resolve) => setTimeout(resolve, MIN_REFRESH_MS))])
    } finally {
      running.current = false
      setRefreshing(false)
    }
  }, [refetch])

  return { refresh, refreshing }
}
