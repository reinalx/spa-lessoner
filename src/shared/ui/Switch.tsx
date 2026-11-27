import styles from './Switch.module.css'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  'aria-labelledby'?: string
  'aria-describedby'?: string
}

export function Switch({ checked, onChange, ...aria }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={styles.switch}
      onClick={() => {
        onChange(!checked)
      }}
      {...aria}
    >
      <span className={styles.thumb} aria-hidden="true" />
    </button>
  )
}
