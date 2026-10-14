import { useEffect, useRef, useState } from 'react'

const HIGHLIGHT_MS = 4000

export function useNewlyAdded(ids: readonly string[]): ReadonlySet<string> {
  const known = useRef<Set<string> | null>(null)
  const timers = useRef<number[]>([])
  const [highlighted, setHighlighted] = useState<ReadonlySet<string>>(new Set())

  useEffect(() => {
    known.current ??= new Set(ids)
    const added = ids.filter((id) => !known.current?.has(id))
    if (added.length === 0) return
    added.forEach((id) => known.current?.add(id))

    setHighlighted((current) => new Set([...current, ...added]))
    timers.current.push(
      window.setTimeout(() => {
        setHighlighted((current) => new Set([...current].filter((id) => !added.includes(id))))
      }, HIGHLIGHT_MS),
    )
  }, [ids])

  useEffect(
    () => () => {
      timers.current.forEach((timer) => {
        window.clearTimeout(timer)
      })
    },
    [],
  )

  return highlighted
}
