import { Button, Icon } from '@/shared/ui'
import styles from './PracticeFailure.module.css'

export function PracticeFailure({ onRetry }: { onRetry: () => void }) {
  return (
    <section role="alert" className={styles.card}>
      <span aria-hidden="true" className={styles.icon}>
        <Icon name="loadError" />
      </span>
      <h2 className={styles.title}>No se han podido cargar tus repasos</h2>
      <p className={styles.text}>
        Comprueba la conexión. Hasta entonces no se puede empezar un repaso.
      </p>
      <Button variant="secondary" size="large" className={styles.retry} onClick={onRetry}>
        Reintentar
      </Button>
    </section>
  )
}
