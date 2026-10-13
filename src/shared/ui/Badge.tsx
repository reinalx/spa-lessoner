import type { ReactNode } from 'react'
import { cx } from './cx'
import styles from './Badge.module.css'

export type BadgeTone = 'error' | 'improvement' | 'pending' | 'success'

/** Short status label. The text carries the meaning; the color only reinforces it. */
export function Badge({
  tone,
  icon,
  children,
}: {
  tone: BadgeTone
  icon?: ReactNode
  children: ReactNode
}) {
  return (
    <span className={cx(styles.badge, styles[tone])}>
      {icon}
      {children}
    </span>
  )
}
