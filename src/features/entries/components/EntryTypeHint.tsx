import { cx } from '@/shared/ui'
import styles from './EntryTypeHint.module.css'

export function EntryTypeHint({ className }: { className?: string }) {
  return (
    <p className={cx(styles.hint, className)}>
      Era correcta, pero se puede decir de forma más natural.
    </p>
  )
}
