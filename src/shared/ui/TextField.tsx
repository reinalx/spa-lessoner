import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cx } from './cx'
import { Field, type FieldProps } from './Field'
import styles from './TextField.module.css'

interface PhraseProps {
  /** Shows the value with the serif used for English phrases. */
  phrase?: boolean
}

export function TextField({
  label,
  hint,
  error,
  optional,
  phrase = false,
  className,
  ...inputProps
}: FieldProps & PhraseProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional}>
      {(accessibility) => (
        <input
          {...inputProps}
          {...accessibility}
          className={cx(
            styles.control,
            phrase && styles.phrase,
            error && styles.invalid,
            className,
          )}
        />
      )}
    </Field>
  )
}

export function TextArea({
  label,
  hint,
  error,
  optional,
  phrase = false,
  className,
  rows = 3,
  ...textareaProps
}: FieldProps & PhraseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional}>
      {(accessibility) => (
        <textarea
          rows={rows}
          {...textareaProps}
          {...accessibility}
          className={cx(
            styles.control,
            styles.multiline,
            phrase && styles.phrase,
            error && styles.invalid,
            className,
          )}
        />
      )}
    </Field>
  )
}
