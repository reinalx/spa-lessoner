import { useId, useRef, type RefObject } from 'react'
import { Icon, cx } from '@/shared/ui'
import { SEARCH_MAX_LENGTH } from '../model/entrySearch'
import styles from './SearchField.module.css'

interface SearchFieldProps {
  variant: 'mobile' | 'desktop'
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
  inputRef?: RefObject<HTMLInputElement | null>
}

export function SearchField({ variant, value, onChange, autoFocus, inputRef }: SearchFieldProps) {
  const id = useId()
  const ownRef = useRef<HTMLInputElement>(null)
  const ref = inputRef ?? ownRef
  const desktop = variant === 'desktop'

  return (
    <div className={cx(styles.field, desktop ? styles.desktop : styles.mobile)}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="search" size={desktop ? 16 : 18} />
      </span>
      <label htmlFor={id} className="visually-hidden">
        Buscar en mis entradas
      </label>
      <input
        ref={ref}
        id={id}
        type="search"
        className={styles.input}
        placeholder={desktop ? 'Buscar frases y explicaciones' : 'Buscar en frases y explicaciones'}
        title={desktop ? 'Buscar (/)' : undefined}
        autoComplete="off"
        maxLength={SEARCH_MAX_LENGTH}
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
        }}
      />
      {value && (
        <button
          type="button"
          className={styles.clear}
          aria-label="Borrar la búsqueda"
          onClick={() => {
            onChange('')
            ref.current?.focus()
          }}
        >
          <Icon name="close" size={desktop ? 14 : 18} strokeWidth={2.5} />
        </button>
      )}
    </div>
  )
}
