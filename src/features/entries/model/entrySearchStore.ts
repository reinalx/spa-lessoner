import { useSyncExternalStore } from 'react'

type FocusTarget = 'field' | 'button'

interface SearchState {
  text: string
  open: boolean
}

const CLOSED: SearchState = { text: '', open: false }

// In memory on purpose, like the filters: the search survives moving around the app but not a reload.
let state: SearchState = CLOSED
let pendingFocus: FocusTarget | null = null
const listeners = new Set<() => void>()

function set(next: SearchState) {
  state = next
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

const actions = {
  setText: (text: string) => {
    set({ ...state, text })
  },
  openSearch: () => {
    pendingFocus = 'field'
    set({ ...state, open: true })
  },
  closeSearch: () => {
    pendingFocus = 'button'
    set(CLOSED)
  },
}

export function useEntrySearch() {
  const current = useSyncExternalStore(subscribe, () => state)
  return { ...current, ...actions }
}

export function takeFocusRequest(target: FocusTarget): boolean {
  if (pendingFocus !== target) return false
  pendingFocus = null
  return true
}

export function resetEntrySearch() {
  state = CLOSED
  pendingFocus = null
}
