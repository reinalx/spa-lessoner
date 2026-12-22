import type { ReactNode } from 'react'
import { Icon } from '@/shared/ui'
import styles from './PracticeEmpty.module.css'

export function PracticeEmpty({ action }: { action?: ReactNode }) {
  return (
    <section aria-labelledby="practice-empty" className={styles.card}>
      <span aria-hidden="true" className={styles.icon}>
        <Icon name="practice" size={30} />
      </span>
      <h2 id="practice-empty" className={styles.title}>
        Aún no hay nada que repasar
      </h2>
      <p className={styles.text}>
        Tus repasos salen de los errores y mejoras que registras. Apunta el primero y podrás
        practicarlo aquí.
      </p>
      <div className={styles.action}>{action}</div>
    </section>
  )
}
