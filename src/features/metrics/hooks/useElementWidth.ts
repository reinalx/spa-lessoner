import { useCallback, useState } from 'react'

export function useElementWidth(fallback: number) {
  const [width, setWidth] = useState(fallback)
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (!element || typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(() => {
        setWidth(element.clientWidth || fallback)
      })
      observer.observe(element)
      return () => {
        observer.disconnect()
      }
    },
    [fallback],
  )
  return [ref, width] as const
}
