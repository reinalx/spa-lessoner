import { useState, type ComponentProps } from 'react'
import { cx } from './cx'
import { Field, type FieldProps } from './Field'
import { Icon } from './Icon'
import styles from './PasswordField.module.css'
import fieldStyles from './TextField.module.css'

export function PasswordField({
  label,
  hint,
  error,
  className,
  ...inputProps
}: FieldProps & Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <Field label={label} hint={hint} error={error}>
      {(accessibility) => (
        <div className={styles.wrapper}>
          <input
            {...inputProps}
            {...accessibility}
            type={visible ? 'text' : 'password'}
            className={cx(fieldStyles.control, error && fieldStyles.invalid, className)}
          />
          <button
            type="button"
            className={styles.toggle}
            aria-label="Mostrar contraseña"
            aria-pressed={visible}
            onClick={() => {
              setVisible((current) => !current)
            }}
          >
            <Icon name={visible ? 'eyeOff' : 'eye'} />
          </button>
        </div>
      )}
    </Field>
  )
}
