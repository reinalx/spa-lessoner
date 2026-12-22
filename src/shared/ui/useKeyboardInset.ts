import { useEffect } from 'react'

const PROPERTY = '--keyboard-inset'

// iOS does not shrink the page for the on-screen keyboard, only the visual viewport.
export function useKeyboardInset(): void {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const update = () => {
      const covered = window.innerHeight - viewport.height - viewport.offsetTop
      document.documentElement.style.setProperty(
        PROPERTY,
        `${Math.max(0, Math.round(covered)).toString()}px`,
      )
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      document.documentElement.style.removeProperty(PROPERTY)
    }
  }, [])
}
