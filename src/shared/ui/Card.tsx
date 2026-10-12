import type { HTMLAttributes } from 'react'
import { cx } from './cx'
import styles from './Card.module.css'

export function Card({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <article className={cx(styles.card, className)} {...props} />
}
