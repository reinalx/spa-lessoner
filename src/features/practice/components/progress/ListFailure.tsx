import { Icon } from '@/shared/ui'
import styles from './progress.module.css'

export function ListFailure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className={styles.failure}>
      <span className={styles.failureText}>{message}</span>
      <button type="button" className={styles.retry} onClick={onRetry}>
        <Icon name="refresh" size={16} />
        Reintentar
      </button>
    </div>
  )
}
