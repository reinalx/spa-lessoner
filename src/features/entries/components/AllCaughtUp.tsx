import type { ReactNode } from 'react'
import { Icon } from '@/shared/ui'
import styles from './AllCaughtUp.module.css'

export function AllCaughtUp({ action }: { action?: ReactNode }) {
  return (
    <section className={styles.card} aria-labelledby="all-caught-up">
      <span className={styles.check} aria-hidden="true">
        <Icon name="check" size={30} strokeWidth={2.5} />
      </span>
      <h2 id="all-caught-up" className={styles.title}>
        Todo <mark className={styles.mark}>al día</mark>
      </h2>
      <p className={styles.text}>Todas tus entradas tienen explicación y etiquetas.</p>
      {action}
    </section>
  )
}
