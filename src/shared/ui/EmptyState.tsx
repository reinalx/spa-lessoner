import type { ReactNode } from 'react'
import { cx } from './cx'
import { Icon, type IconName } from './Icon'
import styles from './EmptyState.module.css'

interface EmptyStateProps {
  icon: IconName
  title: string
  description: string
  action?: ReactNode
  tone?: 'marker' | 'neutral'
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = 'marker',
  className,
}: EmptyStateProps) {
  return (
    <div className={cx(styles.empty, className)}>
      <div className={cx(styles.icon, tone === 'neutral' && styles.neutral)}>
        <Icon name={icon} size={30} />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {action}
    </div>
  )
}
