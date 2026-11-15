import type { ReactNode } from 'react'
import { cx } from './cx'
import styles from './Badge.module.css'

export type BadgeTone = 'error' | 'improvement' | 'neutral' | 'pending' | 'success'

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
