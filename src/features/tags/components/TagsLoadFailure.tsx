import { Button, Icon } from '@/shared/ui'
import styles from './TagsLoadFailure.module.css'

export function TagsLoadFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className={styles.failure}>
      <p className={styles.message}>No se han podido cargar tus etiquetas.</p>
      <Button variant="secondary" className={styles.retry} onClick={onRetry}>
        <Icon name="refresh" size={18} />
        Reintentar
      </Button>
    </div>
  )
}
