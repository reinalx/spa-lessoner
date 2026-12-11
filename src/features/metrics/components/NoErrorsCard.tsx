import { Icon } from '@/shared/ui'
import styles from './NoErrorsCard.module.css'

export function NoErrorsCard({ title, detail }: { title: string; detail: string | null }) {
  return (
    <div className={styles.card}>
      <span aria-hidden="true" className={styles.mark}>
        <Icon name="done" size={24} strokeWidth={2.5} />
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </div>
  )
}
