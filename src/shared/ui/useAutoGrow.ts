import { useLayoutEffect, useRef } from 'react'

const supportsFieldSizing = () =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
    ? CSS.supports('field-sizing', 'content')
    : false

function fitToContent(element: HTMLTextAreaElement) {
  element.style.height = 'auto'
  element.style.height = `${String(element.scrollHeight)}px`
}

// Fallback for browsers without `field-sizing: content` (Safari on iOS among them):
// the CSS `max-height` still caps the height, so the field scrolls past it.
export function useAutoGrow(value: unknown, enabled: boolean) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const active = enabled && !supportsFieldSizing()

  useLayoutEffect(() => {
    if (active && ref.current) fitToContent(ref.current)
  }, [value, active])

  // A field mounted inside a closed dialog measures 0 px; it fits again once it is shown or resized.
  useLayoutEffect(() => {
    const element = ref.current
    if (!active || !element || typeof ResizeObserver === 'undefined') return
    let width = element.clientWidth
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return
      width = element.clientWidth
      fitToContent(element)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [active])

  return ref
}
