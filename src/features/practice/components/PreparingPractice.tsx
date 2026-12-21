import { Icon } from '@/shared/ui'
import styles from './PreparePractice.module.css'

const SEGMENTS = 20

export function PreparingPractice() {
  return (
    <main aria-busy="true" className={styles.preparing}>
      <span aria-hidden="true" className={styles.badge}>
        <Icon name="practice" size={30} />
      </span>
      <h1 className={styles.title}>Preparando tu repaso…</h1>
      <p className={styles.text}>
        Primero, lo que lleva más tiempo esperando y lo que más te cuesta.
      </p>
      <div aria-hidden="true" className={styles.wave}>
        {Array.from({ length: SEGMENTS }, (_, index) => (
          <span key={index} style={{ animationDelay: `${(index * 30).toString()}ms` }} />
        ))}
      </div>
    </main>
  )
}
