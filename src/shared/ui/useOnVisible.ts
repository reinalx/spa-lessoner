import { useCallback, useEffect, useRef } from 'react'

export function useOnVisible(onVisible: () => void, { rootMargin }: { rootMargin?: string } = {}) {
  const latest = useRef(onVisible)

  useEffect(() => {
    latest.current = onVisible
  })

  return useCallback(
    (element: Element | null) => {
      if (!element) return undefined
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some(({ isIntersecting }) => isIntersecting)) latest.current()
        },
        { rootMargin },
      )
      observer.observe(element)
      return () => {
        observer.disconnect()
      }
    },
    [rootMargin],
  )
}
