import styles from './EntryTypeHint.module.css'

export function EntryTypeHint({ className }: { className?: string }) {
  return (
    <p className={className ? `${styles.hint} ${className}` : styles.hint}>
      Era correcta, pero se puede decir de forma más natural.
    </p>
  )
}
