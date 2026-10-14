import { Icon } from '@/shared/ui'
import type { EntryDestination } from '../model/entryDestination'
import styles from './ClassDestination.module.css'

export function ClassDestination({ destination }: { destination: EntryDestination }) {
  return (
    <div className={styles.destination}>
      <span className={styles.label}>Clase</span>
      <div className={styles.value}>
        <span className={styles.icon}>
          <Icon name="classes" size={18} />
        </span>
        <span className={styles.name}>{destination.title}</span>
        <span className={styles.status}>En curso</span>
        <span
          className={styles.lock}
          role="img"
          aria-label="No se puede cambiar mientras la clase esté en curso"
        >
          <Icon name="lock" size={18} />
        </span>
      </div>
      <p className={styles.note}>
        Mientras la clase esté en curso, lo que apuntes se guarda en ella.
      </p>
    </div>
  )
}
