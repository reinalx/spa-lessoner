import { Link } from 'react-router'
import { Icon, Skeleton } from '@/shared/ui'
import type { EntryClassSlot } from '@/features/entries'
import { displayTitle } from '../model/classSession'
import { ACTIVE_CLASS_SESSION_PATH, classSessionPath } from '../paths'
import styles from './EntryClassCard.module.css'

export const entryClassSlot: EntryClassSlot = ({ classSession }) => (
  <section className={styles.card} aria-label="Clase">
    <div className={styles.text}>
      <h3 className={styles.title}>Clase</h3>
      {classSession === undefined ? (
        <Skeleton width="140px" height="18px" radius="6px" />
      ) : (
        <p className={styles.name}>{classSession ? displayTitle(classSession) : 'Sin clase'}</p>
      )}
    </div>
    {classSession && (
      <Link
        to={
          classSession.endedAt === null
            ? ACTIVE_CLASS_SESSION_PATH
            : classSessionPath(classSession.id)
        }
        className={styles.link}
      >
        Ir a la clase
        <Icon name="chevron" size={18} />
      </Link>
    )}
  </section>
)
