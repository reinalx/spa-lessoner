import { cx, Icon } from '@/shared/ui'
import { deviceTimeZone, todayIn } from '@/shared/format/deviceDate'
import type { PracticeSummary } from '../../api/practiceApi'
import { nextReviewDay } from '../../model/practiceTexts'
import shared from '../practiceTest.module.css'
import entrance from './entrance.module.css'
import styles from './NextStep.module.css'

interface NextStepProps {
  wide: boolean
  instant: boolean
  loading: boolean
  summary: PracticeSummary | undefined
  onStart: () => void
  onLeave: () => void
}

const today = () => todayIn(deviceTimeZone(), new Date())

export function NextStep({ wide, instant, loading, summary, onStart, onLeave }: NextStepProps) {
  const due = summary?.dueEntries ?? 0
  const upToDate = summary?.dueEntries === 0 ? summary.nextReview : null
  const inProgress = Boolean(summary?.inProgressTest)
  const startButton = (
    <button
      type="button"
      className={cx(shared.press, shared.primary, styles.main)}
      onClick={onStart}
    >
      {inProgress ? 'Continuar repaso' : 'Empezar otro repaso'}
    </button>
  )
  const leaveButton = (secondary: boolean) => (
    <button
      type="button"
      className={cx(shared.press, secondary ? shared.secondary : cx(shared.primary, styles.main))}
      onClick={onLeave}
    >
      Volver a Tests
    </button>
  )

  if (wide) {
    return (
      <div className={styles.aside}>
        {loading ? (
          <span
            aria-hidden="true"
            data-testid="next-step-loading"
            className={styles.asideSkeleton}
          />
        ) : (
          <>
            {due > 0 && (
              <p className={styles.line}>
                <strong>
                  {due === 1 ? 'Te queda' : 'Te quedan'} {due}
                </strong>{' '}
                para hoy
              </p>
            )}
            {due > 0 && inProgress && <p className={styles.line}>Tienes un repaso a medias</p>}
            {upToDate && (
              <p className={styles.line}>
                <strong>Estás al día.</strong> Siguiente: {nextReviewDay(upToDate.date, today())},
                con {upToDate.entries}
              </p>
            )}
            {due > 0 ? startButton : leaveButton(false)}
          </>
        )}
      </div>
    )
  }

  return (
    <section
      aria-label="Siguiente paso"
      className={cx(styles.section, !instant && entrance.enter, !instant && entrance.fourth)}
    >
      {loading ? (
        <span aria-hidden="true" data-testid="next-step-loading" className={styles.skeleton} />
      ) : due > 0 ? (
        <>
          <div className={styles.due}>
            <span className={styles.figure}>{due}</span>
            <span className={styles.texts}>
              <span className={styles.title}>
                {due === 1 ? 'Te queda para hoy' : 'Te quedan para hoy'}
              </span>
              <span className={styles.more}>
                {inProgress ? 'Tienes un repaso a medias' : 'Otro repaso, si te apetece'}
              </span>
            </span>
          </div>
          {startButton}
          {leaveButton(true)}
        </>
      ) : (
        <>
          {upToDate && (
            <div className={styles.upToDate}>
              <span aria-hidden="true" className={styles.icon}>
                <Icon name="calendarCheck" size={20} />
              </span>
              <span className={styles.texts}>
                <span className={styles.title}>Estás al día</span>
                <span className={styles.next}>
                  Siguiente repaso: {nextReviewDay(upToDate.date, today())}, con {upToDate.entries}
                </span>
              </span>
            </div>
          )}
          {leaveButton(false)}
        </>
      )}
    </section>
  )
}
