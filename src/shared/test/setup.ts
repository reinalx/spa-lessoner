import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach } from 'vitest'
import { installIntersectionObserver } from './intersectionObserver'
import { installMatchMedia } from './matchMedia'
import { server } from './server'

// jsdom has no showModal()/close(): enough of them for components built on the native <dialog>.
if (!('showModal' in HTMLDialogElement.prototype)) {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    },
    close(this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    },
  })
}

// jsdom has no pointer capture: the swipe gestures only need it not to fail.
Object.assign(HTMLElement.prototype, { setPointerCapture: () => undefined })

// jsdom has no matchMedia. Width queries follow setViewport (mobile by default) and any other query matches.
// Tests run with reduced motion (see setReducedMotion), so nothing waits for an exit animation by default.
installMatchMedia()

// jsdom has no IntersectionObserver: tests drive it by hand with reveal().
installIntersectionObserver()

// Listening at load, not in beforeAll: openapi-fetch keeps the fetch it finds when apiClient is created.
server.listen({ onUnhandledRequest: 'error' })

afterEach(() => {
  cleanup()
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
