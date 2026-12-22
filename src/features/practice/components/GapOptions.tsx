import type { CSSProperties } from 'react'
import { cx } from '@/shared/ui'
import { optionLabel } from '../model/questionView'
import shared from './practiceTest.module.css'
import styles from './GapOptions.module.css'

interface GapOptionsProps {
  options: string[]
  numbered: boolean
  onPick: (option: string) => void
}

export function GapOptions({ options, numbered, onPick }: GapOptionsProps) {
  return (
    <div
      role="group"
      aria-label="Opciones"
      className={styles.options}
      style={{ '--options': options.length } as CSSProperties}
    >
      {options.map((option, index) => (
        <button
          key={option}
          type="button"
          className={cx(shared.press, styles.option)}
          onClick={() => {
            onPick(option)
          }}
        >
          {numbered && (
            <kbd aria-hidden="true" className={styles.key}>
              {index + 1}
            </kbd>
          )}
          {optionLabel(option)}
        </button>
      ))}
    </div>
  )
}
