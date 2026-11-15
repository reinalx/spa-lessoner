import { act } from '@testing-library/react'

class TestIntersectionObserver implements IntersectionObserver {
  static readonly active = new Set<TestIntersectionObserver>()

  readonly root = null
  readonly rootMargin: string
  readonly thresholds = [0]
  readonly targets = new Set<Element>()

  private readonly callback: IntersectionObserverCallback

  constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
    this.callback = callback
    this.rootMargin = options.rootMargin ?? '0px'
    TestIntersectionObserver.active.add(this)
  }

  observe(target: Element): void {
    this.targets.add(target)
  }

  unobserve(target: Element): void {
    this.targets.delete(target)
  }

  disconnect(): void {
    this.targets.clear()
    TestIntersectionObserver.active.delete(this)
  }

  takeRecords(): IntersectionObserverEntry[] {
    return []
  }

  report(target: Element, isIntersecting: boolean): void {
    const entry = { target, isIntersecting } as IntersectionObserverEntry
    this.callback([entry], this)
  }
}

function observersOf(target: Element): TestIntersectionObserver[] {
  return [...TestIntersectionObserver.active].filter((observer) => observer.targets.has(target))
}

export function reveal(target: Element, isIntersecting = true): void {
  act(() => {
    observersOf(target).forEach((observer) => {
      observer.report(target, isIntersecting)
    })
  })
}

export function revealObserved(): void {
  act(() => {
    TestIntersectionObserver.active.forEach((observer) => {
      observer.targets.forEach((target) => {
        observer.report(target, true)
      })
    })
  })
}

export function isObserved(target: Element): boolean {
  return observersOf(target).length > 0
}

export function installIntersectionObserver(): void {
  Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: TestIntersectionObserver,
  })
}
