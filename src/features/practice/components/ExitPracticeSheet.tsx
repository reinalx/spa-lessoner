import { cx, Icon, Sheet, type IconName } from '@/shared/ui'
import shared from './practiceTest.module.css'
import styles from './ExitPracticeSheet.module.css'

interface ExitPracticeSheetProps {
  open: boolean
  instant: boolean
  answered: number
  questions: number
  onContinue: () => void
  onLater: () => void
  onAbandon: () => void
}

interface RowProps {
  icon: IconName
  title: string
  note: string
  danger?: boolean
  onClick: () => void
}

function Row({ icon, title, note, danger = false, onClick }: RowProps) {
  return (
    <button type="button" className={cx(styles.row, danger && styles.danger)} onClick={onClick}>
      <span aria-hidden="true" className={styles.icon}>
        <Icon name={icon} size={20} />
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        <span className={styles.note}>{note}</span>
      </span>
    </button>
  )
}

export function ExitPracticeSheet({
  open,
  instant,
  answered,
  questions,
  onContinue,
  onLater,
  onAbandon,
}: ExitPracticeSheetProps) {
  const left = questions - answered

  return (
    <Sheet
      open={open}
      instant={instant}
      title="¿Salir del repaso?"
      showClose={false}
      className={styles.sheet}
      onClose={onContinue}
      headerNote={
        <p className={styles.summary}>
          Llevas {answered} de {questions}. Lo que has respondido ya cuenta.
        </p>
      }
    >
      <div className={styles.rows}>
        <Row
          icon="pause"
          title="Seguir más tarde"
          note="Lo retomas desde Tests, donde lo dejaste"
          onClick={onLater}
        />
        <Row
          icon="flag"
          title="Abandonar repaso"
          note={
            left === 1
              ? 'La que falta sigue para repasar'
              : `Las ${left.toString()} que faltan siguen para repasar`
          }
          danger
          onClick={onAbandon}
        />
      </div>
      <button type="button" className={cx(shared.press, shared.primary)} onClick={onContinue}>
        Seguir repasando
      </button>
    </Sheet>
  )
}
