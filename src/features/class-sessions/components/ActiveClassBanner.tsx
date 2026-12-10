import { Link } from 'react-router'
import { cx, Icon } from '@/shared/ui'
import { ACTIVE_CLASS_SESSION_PATH } from '../paths'
import { useClassSessionEntries } from '../hooks/useClassSessionEntries'
import { countLabel } from '../model/classSessionEntries'
import { formatElapsed } from '../model/time'
import type { ClassSession } from '../model/classSession'
import styles from './ClassSessionIndicator.module.css'

interface ActiveClassBannerProps {
  session: ClassSession
  now: number
  detail?: string
}

export function ActiveClassBanner({ session, now, detail }: ActiveClassBannerProps) {
  return (
    <Link to={ACTIVE_CLASS_SESSION_PATH} className={cx(styles.band, styles.active)}>
      <span className={styles.liveDot} aria-hidden="true" />
      <span className={styles.text}>
        <span className={styles.headline}>
          {`Clase en curso · ${formatElapsed(session.startedAt, now)}`}
        </span>
        {detail === undefined ? (
          <ClassCounts sessionId={session.id} />
        ) : (
          <span className={styles.counts}>{detail}</span>
        )}
      </span>
      <span className={styles.link}>
        Ver clase
        <Icon name="chevron" size={18} />
      </span>
    </Link>
  )
}

function ClassCounts({ sessionId }: { sessionId: string }) {
  const { data, isError } = useClassSessionEntries(sessionId)

  if (isError) return null

  return (
    <span className={styles.counts}>
      {data &&
        `${countLabel(data.errorCount, 'error')} · ${countLabel(data.improvementCount, 'improvement')}`}
    </span>
  )
}
