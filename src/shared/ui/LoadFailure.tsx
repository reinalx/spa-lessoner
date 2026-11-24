import { Button } from './Button'
import { cx } from './cx'
import styles from './LoadFailure.module.css'

interface LoadFailureProps {
  variant: 'block' | 'inline'
  message: string
  onRetry: () => void
}

export function LoadFailure({ variant, message, onRetry }: LoadFailureProps) {
  const block = variant === 'block'

  return (
    <div role="alert" className={cx(styles.failure, block ? styles.block : styles.inline)}>
      <p className={styles.message}>{message}</p>
      {block ? (
        <Button onClick={onRetry}>Reintentar</Button>
      ) : (
        <button type="button" className={styles.retry} onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  )
}
