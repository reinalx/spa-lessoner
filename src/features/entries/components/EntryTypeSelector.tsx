import { useRef, type KeyboardEvent } from 'react'
import { cx } from '@/shared/ui'
import type { EntryType } from '../api/entriesApi'
import styles from './EntryTypeSelector.module.css'

const OPTIONS: readonly { type: EntryType; label: string }[] = [
  { type: 'ERROR', label: 'Error' },
  { type: 'IMPROVEMENT', label: 'Mejora' },
]

const NEXT_KEYS = ['ArrowRight', 'ArrowDown']
const PREVIOUS_KEYS = ['ArrowLeft', 'ArrowUp']

interface EntryTypeSelectorProps {
  value: EntryType
  onChange: (type: EntryType) => void
  size: 'large' | 'compact'
  disabled?: boolean
}

export function EntryTypeSelector({ value, onChange, size, disabled }: EntryTypeSelectorProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  const choose = (index: number) => {
    const option = OPTIONS[index]
    if (!option) return
    onChange(option.type)
    buttons.current[index]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (NEXT_KEYS.includes(event.key)) {
      event.preventDefault()
      choose((index + 1) % OPTIONS.length)
    } else if (PREVIOUS_KEYS.includes(event.key)) {
      event.preventDefault()
      choose((index - 1 + OPTIONS.length) % OPTIONS.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(index)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Tipo de entrada"
      className={cx(styles.group, size === 'large' ? styles.large : styles.compact)}
    >
      {OPTIONS.map(({ type, label }, index) => {
        const checked = type === value
        return (
          <button
            key={type}
            ref={(element) => {
              buttons.current[index] = element
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            disabled={disabled}
            className={cx(
              styles.option,
              type === 'ERROR' ? styles.error : styles.improvement,
              checked && styles.checked,
            )}
            onClick={() => {
              onChange(type)
            }}
            onKeyDown={(event) => {
              handleKeyDown(event, index)
            }}
          >
            <span className={styles.dot} aria-hidden="true" />
            {label}
          </button>
        )
      })}
    </div>
  )
}
