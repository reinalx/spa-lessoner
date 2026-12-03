import { Link } from 'react-router'
import { Card, Icon } from '@/shared/ui'
import type { ClassSessionOverview } from '../api/classSessionsApi'
import { displayTitle } from '../model/classSession'
import { classSummaryLine } from '../model/classSummaryLine'
import { formatClassStart, formatDurationMinutes } from '../model/time'
import { classSessionPath } from '../paths'
import styles from './ClassSessionCard.module.css'

export function ClassSessionCard({ overview }: { overview: ClassSessionOverview }) {
  const { session, durationMinutes } = overview

  return (
    <Card className={styles.card}>
      <div className={styles.text}>
        <h3 className={styles.title}>
          <Link to={classSessionPath(session.id)} className={styles.link}>
            {displayTitle(session)}
          </Link>
        </h3>
        <p className={styles.when}>
          {`${formatClassStart(session.startedAt)} · ${formatDurationMinutes(durationMinutes)}`}
        </p>
        <p className={styles.summary}>{classSummaryLine(overview)}</p>
      </div>
      <span className={styles.chevron}>
        <Icon name="chevron" size={20} />
      </span>
    </Card>
  )
}
