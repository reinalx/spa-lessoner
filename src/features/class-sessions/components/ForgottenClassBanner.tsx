import { Button, cx } from '@/shared/ui'
import type { ClassSession } from '../model/classSession'
import { describeStart, elapsedSince, formatDuration } from '../model/time'
import { FinishClassSessionButton } from './FinishClassSessionButton'
import styles from './ClassSessionIndicator.module.css'

interface ForgottenClassBannerProps {
  session: ClassSession
  now: number
  onStillInClass: () => void
}

export function ForgottenClassBanner({ session, now, onStillInClass }: ForgottenClassBannerProps) {
  const since = describeStart(session.startedAt, now)
  const duration = formatDuration(elapsedSince(session.startedAt, now))

  return (
    <section className={cx(styles.band, styles.forgotten)} aria-labelledby="forgotten-class">
      <span className={styles.text}>
        <span id="forgotten-class" className={styles.headline}>
          ¿Sigues en clase?
        </span>
        <span className={styles.subtitle}>{`Empezó ${since}, hace ${duration}.`}</span>
      </span>
      <div className={styles.actions}>
        <Button size="medium" onClick={onStillInClass}>
          Sigo en clase
        </Button>
        <FinishClassSessionButton session={session} />
      </div>
    </section>
  )
}
