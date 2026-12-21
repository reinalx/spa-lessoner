import { useEffect, useId, useRef } from 'react'
import { cx, useKeyboardInset } from '@/shared/ui'
import shared from './practiceTest.module.css'
import styles from './GapWriteForm.module.css'

interface GapWriteFormProps {
  value: string
  gap: number
  lastGap: boolean
  locked: boolean
  desktop: boolean
  alert?: React.ReactNode
  onChange: (value: string) => void
  onNext: () => void
  onSubmit: () => void
}

export function GapWriteForm({
  value,
  gap,
  lastGap,
  locked,
  desktop,
  alert,
  onChange,
  onNext,
  onSubmit,
}: GapWriteFormProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  useKeyboardInset()

  useEffect(() => {
    input.current?.focus()
  }, [gap])

  return (
    <div className={styles.dock}>
      {alert}
      <form
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (value.trim() === '') return
          if (lastGap) onSubmit()
          else onNext()
        }}
      >
        <label htmlFor={id} className="visually-hidden">
          Lo que va en el hueco
        </label>
        <input
          ref={input}
          id={id}
          className={styles.input}
          value={value}
          readOnly={locked}
          maxLength={2000}
          placeholder="Escribe lo que va en el hueco"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint={lastGap ? 'send' : 'next'}
          onChange={(event) => {
            onChange(event.target.value)
          }}
        />
        <button type="submit" className={cx(shared.press, shared.primary, styles.submit)}>
          Comprobar
          {desktop && (
            <kbd aria-hidden="true" className={shared.kbd}>
              Intro
            </kbd>
          )}
        </button>
      </form>
    </div>
  )
}
