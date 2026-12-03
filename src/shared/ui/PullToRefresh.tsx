import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { cx } from './cx'
import styles from './PullToRefresh.module.css'

export const PULL_THRESHOLD = 64
const MAX_PULL = 96
const HOLD_AT = 56
const SETTLE_MS = 300

interface PullToRefreshProps {
  onRefresh: () => Promise<unknown>
  children: ReactNode
}

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const content = useRef<HTMLDivElement>(null)
  const indicator = useRef<HTMLDivElement>(null)
  const refreshRef = useRef(onRefresh)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    refreshRef.current = onRefresh
  })

  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.overscrollBehaviorY
    root.style.overscrollBehaviorY = 'contain'

    let startY: number | null = null
    let pull = 0
    let busy = false

    let settle: ReturnType<typeof setTimeout> | undefined

    const place = (offset: number, animated: boolean) => {
      const list = content.current
      const spinner = indicator.current
      if (!list || !spinner) return
      clearTimeout(settle)
      for (const element of [list, spinner]) element.toggleAttribute('data-animated', animated)
      const progress = Math.min(offset / PULL_THRESHOLD, 1)
      list.style.transform = `translateY(${offset.toString()}px)`
      spinner.style.transform = `translateY(${(offset - 48).toString()}px) rotate(${(progress * 270).toString()}deg)`
      spinner.style.opacity = progress.toString()
      if (offset === 0) {
        settle = setTimeout(
          () => {
            list.style.transform = ''
          },
          animated ? SETTLE_MS : 0,
        )
      }
    }

    const onStart = (event: TouchEvent) => {
      const inDialog = event.target instanceof Element && event.target.closest('dialog')
      if (busy || event.touches.length !== 1 || window.scrollY > 0 || inDialog) return
      startY = event.touches[0]?.clientY ?? null
      pull = 0
    }

    const onMove = (event: TouchEvent) => {
      if (startY === null) return
      const distance = (event.touches[0]?.clientY ?? startY) - startY
      if (distance <= 0 || window.scrollY > 0) {
        if (pull > 0) place(0, true)
        startY = null
        pull = 0
        return
      }
      event.preventDefault()
      pull = Math.min(distance / 2, MAX_PULL)
      place(pull, false)
    }

    const onEnd = () => {
      if (startY === null) return
      startY = null
      if (pull < PULL_THRESHOLD) {
        place(0, true)
        return
      }
      busy = true
      setRefreshing(true)
      place(HOLD_AT, true)
      void refreshRef.current().finally(() => {
        busy = false
        setRefreshing(false)
        place(0, true)
      })
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    return () => {
      clearTimeout(settle)
      root.style.overscrollBehaviorY = previous
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
    }
  }, [])

  return (
    <div className={styles.root}>
      <div ref={indicator} className={styles.indicator} aria-hidden="true">
        <span className={cx(styles.icon, refreshing && styles.spinning)}>
          <Icon name="refresh" size={20} />
        </span>
      </div>
      {refreshing && (
        <span className="visually-hidden" role="status">
          Recargando…
        </span>
      )}
      <div ref={content}>{children}</div>
    </div>
  )
}
