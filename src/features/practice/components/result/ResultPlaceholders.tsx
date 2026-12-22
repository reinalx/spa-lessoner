import { cx, Icon } from '@/shared/ui'
import shared from '../practiceTest.module.css'
import styles from './ResultPlaceholders.module.css'

export function ResultSkeleton({ wide }: { wide: boolean }) {
  return (
    <div role="status" className={cx(styles.skeleton, wide && styles.wide)}>
      <span className="visually-hidden">Cargando el resultado</span>
      {wide ? (
        <>
          <span aria-hidden="true" className={styles.band} />
          <span aria-hidden="true" className={styles.column} />
          <span aria-hidden="true" className={styles.column} />
        </>
      ) : (
        <>
          <span aria-hidden="true" className={styles.card} />
          <span aria-hidden="true" className={styles.heading} />
          <span aria-hidden="true" className={styles.groups} />
        </>
      )}
    </div>
  )
}

export function ResultFailure({ onRetry, onLeave }: { onRetry: () => void; onLeave: () => void }) {
  return (
    <div role="alert" className={styles.failure}>
      <span aria-hidden="true" className={styles.icon}>
        <Icon name="loadError" size={30} />
      </span>
      <h1 className={styles.title}>No se ha podido cargar el resultado</h1>
      <p className={styles.text}>
        Tus respuestas están guardadas. Comprueba la conexión y vuelve a intentarlo.
      </p>
      <div className={styles.actions}>
        <button type="button" className={cx(shared.press, shared.primary)} onClick={onRetry}>
          Reintentar
        </button>
        <button type="button" className={cx(shared.press, shared.secondary)} onClick={onLeave}>
          Volver a Tests
        </button>
      </div>
    </div>
  )
}
