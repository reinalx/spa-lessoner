import { useSyncExternalStore } from 'react'

let leaving: ReadonlySet<string> = new Set()
const listeners = new Set<() => void>()

function set(next: ReadonlySet<string>) {
  leaving = next
  listeners.forEach((listener) => {
    listener()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function markLeaving(id: string) {
  set(new Set(leaving).add(id))
}

export function unmarkLeaving(id: string) {
  if (!leaving.has(id)) return
  const next = new Set(leaving)
  next.delete(id)
  set(next)
}

export function useLeaving(id: string): boolean {
  return useSyncExternalStore(subscribe, () => leaving.has(id))
}
