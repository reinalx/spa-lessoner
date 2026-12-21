import { cx } from '@/shared/ui'
import shared from './practiceTest.module.css'
import styles from './UnsavedAnswerAlert.module.css'

export function UnsavedAnswerAlert({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className={styles.alert}>
      <span>No se ha guardado tu respuesta</span>
      <button type="button" className={cx(shared.press, styles.retry)} onClick={onRetry}>
        Reintentar
      </button>
    </div>
  )
}
