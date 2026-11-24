import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { cx } from './cx'
import styles from './ClampedText.module.css'

interface ClampedTextProps {
  lines: number
  tooltip: string
  focusable?: boolean
  className?: string
  children: ReactNode
}

export function ClampedText({
  lines,
  tooltip,
  focusable = true,
  className,
  children,
}: ClampedTextProps) {
  const textRef = useRef<HTMLSpanElement>(null)
  const [clamped, setClamped] = useState(false)
  const [shown, setShown] = useState(false)

  const measure = useCallback(() => {
    const text = textRef.current
    if (text) setClamped(text.scrollHeight > text.clientHeight + 1)
  }, [])

  useLayoutEffect(() => {
    measure()
    const text = textRef.current
    if (!text || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(text)
    return () => {
      observer.disconnect()
    }
  }, [measure, children])

  const show = () => {
    setShown(true)
  }
  const hide = () => {
    setShown(false)
  }

  return (
    <span
      className={cx(styles.wrapper, className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === 'Escape') hide()
      }}
    >
      <span
        ref={textRef}
        className={styles.text}
        style={{ '--lines': lines } as CSSProperties}
        tabIndex={clamped && focusable ? 0 : undefined}
      >
        {children}
      </span>
      {clamped && shown && (
        <span className={styles.tooltip} aria-hidden="true">
          {tooltip}
        </span>
      )}
    </span>
  )
}
