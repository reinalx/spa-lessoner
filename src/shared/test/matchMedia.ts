import { afterEach } from 'vitest'

const VIEWPORTS = { mobile: 390, desktop: 1280 } as const

type Viewport = keyof typeof VIEWPORTS
type Listener = () => void

const DIMENSION = /^\(\s*(min|max)-width:\s*(\d+)px\s*\)$/

let width: number = VIEWPORTS.mobile
const listeners = new Set<Listener>()

function matches(query: string): boolean {
  const dimension = DIMENSION.exec(query)
  if (!dimension) return true
  const limit = Number(dimension[2])
  return dimension[1] === 'min' ? width >= limit : width <= limit
}

function mediaQueryList(query: string) {
  return {
    media: query,
    get matches() {
      return matches(query)
    },
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
  }
}

export function setViewport(viewport: Viewport): void {
  width = VIEWPORTS[viewport]
  listeners.forEach((listener) => {
    listener()
  })
}

export function installMatchMedia(): void {
  Object.defineProperty(window, 'matchMedia', { writable: true, value: mediaQueryList })
  afterEach(() => {
    width = VIEWPORTS.mobile
    listeners.clear()
  })
}
