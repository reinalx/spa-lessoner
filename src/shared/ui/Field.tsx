import { useId, type ReactNode } from 'react'
import { cx } from './cx'
import { motion } from './motion'
import styles from './TextField.module.css'

export interface FieldProps {
  label: string
  hint?: string
  error?: string
  optional?: boolean
}

export interface ControlAccessibility {
  id: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

export function Field({
  label,
  hint,
  error,
  optional = false,
  children,
}: FieldProps & { children: (control: ControlAccessibility) => ReactNode }) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = error ? errorId : hint ? hintId : undefined

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {optional && (
          <>
            {' '}
            <span className={styles.optional}>(opcional)</span>
          </>
        )}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {error ? (
        <div id={errorId} className={cx(styles.error, motion.rise)}>
          {error}
        </div>
      ) : (
        hint && (
          <div id={hintId} className={styles.hint}>
            {hint}
          </div>
        )
      )}
    </div>
  )
}
