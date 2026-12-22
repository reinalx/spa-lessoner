import type { ReactNode } from 'react'
import { cx, HighlightedText, Icon } from '@/shared/ui'
import type { components } from '@/shared/api/schema'
import shared from './practiceTest.module.css'
import styles from './AnswerFeedbackPanel.module.css'

type Correction = components['schemas']['PracticeCorrection']

function Sentence({ correction }: { correction: Correction }) {
  return (
    <span className={styles.sentence}>
      <HighlightedText
        text={correction.sentence}
        ranges={correction.changes}
        markClassName={styles.change}
      />
    </span>
  )
}

function Title({ icon, text }: { icon: 'check' | 'close'; text: string }) {
  return (
    <div className={styles.titleRow}>
      <span aria-hidden="true" className={styles.badge}>
        <Icon name={icon} size={icon === 'check' ? 17 : 15} strokeWidth={3} />
      </span>
      <span className={styles.title}>{text}</span>
    </div>
  )
}

interface CorrectPanelProps {
  title: string
  correction: Correction
  instant: boolean
}

export function CorrectPanel({ title, correction, instant }: CorrectPanelProps) {
  return (
    <section role="status" className={cx(styles.panel, styles.correct, instant && styles.instant)}>
      <Title icon="check" text={title} />
      <div>
        <Sentence correction={correction} />
      </div>
      <div aria-hidden="true" className={styles.track}>
        <div className={styles.countdown} />
      </div>
      <span className={styles.note}>Siguiente en un momento · toca para seguir ya</span>
    </section>
  )
}

interface WrongPanelProps {
  solution: boolean
  correction: Correction
  desktop: boolean
  instant: boolean
  onNext: () => void
}

export function WrongPanel({ solution, correction, desktop, instant, onNext }: WrongPanelProps) {
  return (
    <section role="alert" className={cx(styles.panel, styles.wrong, instant && styles.instant)}>
      <Title icon="close" text={solution ? 'La solución' : 'Respuesta incorrecta'} />
      <div className={styles.answer}>
        <span className={styles.label}>Lo correcto</span>
        <Sentence correction={correction} />
      </div>
      {correction.explanation !== null && correction.explanation !== '' && (
        <div className={styles.scroll}>
          <p className={styles.explanation}>{correction.explanation}</p>
        </div>
      )}
      <button
        type="button"
        className={cx(shared.press, shared.primary, styles.next)}
        onClick={onNext}
      >
        Siguiente
        {desktop ? (
          <kbd aria-hidden="true" className={shared.kbd}>
            Intro
          </kbd>
        ) : (
          <Icon name="arrowRight" size={20} strokeWidth={2.5} />
        )}
      </button>
    </section>
  )
}

interface RetryPanelProps {
  alert: ReactNode
  instant: boolean
  onSolution: () => void
  onHint: () => void
}

export function RetryPanel({ alert, instant, onSolution, onHint }: RetryPanelProps) {
  return (
    <section role="alert" className={cx(styles.panel, styles.wrong, instant && styles.instant)}>
      <Title icon="close" text="Respuesta incorrecta" />
      {alert}
      <p className={cx(styles.explanation, styles.inset)}>
        Pide una pista para verlo con opciones y volver a intentarlo, o mira la solución.
      </p>
      <div className={styles.choices}>
        <button type="button" className={cx(shared.press, shared.secondary)} onClick={onSolution}>
          Ver solución
        </button>
        <button type="button" className={cx(shared.press, shared.primary)} onClick={onHint}>
          <Icon name="bulb" size={18} />
          Pedir pista
        </button>
      </div>
    </section>
  )
}
