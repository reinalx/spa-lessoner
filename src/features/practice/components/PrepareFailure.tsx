import { cx, Icon } from '@/shared/ui'
import shared from './practiceTest.module.css'
import styles from './PreparePractice.module.css'

export function PrepareFailure({ onRetry, onLeave }: { onRetry: () => void; onLeave: () => void }) {
  return (
    <main role="alert" className={styles.failure}>
      <span aria-hidden="true" className={styles.badge}>
        <Icon name="loadError" size={30} />
      </span>
      <h1 className={styles.title}>No se ha podido preparar el repaso</h1>
      <p className={styles.text}>
        Comprueba la conexión y vuelve a intentarlo. No se ha empezado ningún repaso.
      </p>
      <div className={styles.actions}>
        <button type="button" className={cx(shared.press, shared.primary)} onClick={onRetry}>
          Reintentar
        </button>
        <button type="button" className={cx(shared.press, shared.secondary)} onClick={onLeave}>
          Volver a Tests
        </button>
      </div>
    </main>
  )
}
