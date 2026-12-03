import type { ComponentProps, Ref } from 'react'
import { cx } from './cx'
import { Field, type FieldProps } from './Field'
import { useAutoGrow } from './useAutoGrow'
import styles from './TextField.module.css'

export function TextField({
  label,
  hint,
  error,
  optional,
  className,
  ...inputProps
}: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} hint={hint} error={error} optional={optional}>
      {(accessibility) => (
        <input
          {...inputProps}
          {...accessibility}
          className={cx(styles.control, error && styles.invalid, className)}
        />
      )}
    </Field>
  )
}

interface TextAreaProps extends FieldProps, ComponentProps<'textarea'> {
  phrase?: boolean
}

export function TextArea({
  ref,
  label,
  hint,
  error,
  optional,
  phrase = false,
  className,
  rows = phrase ? 1 : 3,
  ...textareaProps
}: TextAreaProps) {
  const grow = useAutoGrow(textareaProps.value, phrase)

  return (
    <Field label={label} hint={hint} error={error} optional={optional}>
      {(accessibility) => (
        <textarea
          ref={(element) => {
            grow.current = element
            assignRef(ref, element)
          }}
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

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}
