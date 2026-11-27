import { useState } from 'react'

export function useLastDefined<T>(current: T | undefined): T | undefined {
  const [last, setLast] = useState(current)
  if (current !== undefined && current !== last) setLast(current)
  return current ?? last
}
