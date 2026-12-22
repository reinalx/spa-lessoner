import { cx, Icon } from '@/shared/ui'
import shared from './practiceTest.module.css'
import styles from './ChooseCorrectQuestion.module.css'

interface ChooseCorrectQuestionProps {
  label: string
  sentences: string[]
  chosen: string | undefined
  correct: string | undefined
  numbered: boolean
  onChoose: (sentence: string) => void
}

export function ChooseCorrectQuestion({
  label,
  sentences,
  chosen,
  correct,
  numbered,
  onChoose,
}: ChooseCorrectQuestionProps) {
  const corrected = correct !== undefined

  return (
    <div role="radiogroup" aria-label={label} className={styles.group}>
      {sentences.map((sentence, index) => {
        const right = corrected && sentence === correct
        const wrong = corrected && sentence === chosen && !right
        return (
          <button
            key={sentence}
            type="button"
            role="radio"
            aria-checked={sentence === chosen}
            className={cx(
              shared.press,
              styles.card,
              right && styles.right,
              wrong && styles.wrong,
              corrected && !right && !wrong && styles.dimmed,
            )}
            onClick={() => {
              onChoose(sentence)
            }}
          >
            {numbered && (
              <kbd aria-hidden="true" className={styles.key}>
                {index + 1}
              </kbd>
            )}
            <span className={styles.sentence}>{sentence}</span>
            {right && (
              <span role="img" aria-label="Correcta" className={styles.mark}>
                <Icon name="check" size={15} strokeWidth={3} />
              </span>
            )}
            {wrong && (
              <span role="img" aria-label="Tu respuesta, incorrecta" className={styles.mark}>
                <Icon name="close" size={14} strokeWidth={3} />
              </span>
            )}
            {!right && !wrong && <span aria-hidden="true" className={styles.noMark} />}
          </button>
        )
      })}
    </div>
  )
}
