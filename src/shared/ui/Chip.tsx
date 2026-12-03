import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import styles from './Chip.module.css'

export function Chip({ label }: { label: ReactNode }) {
  return <span className={styles.chip}>{label}</span>
}

interface ChipToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  label: string
  selected: boolean
  onChange: (selected: boolean) => void
  variant?: 'tag' | 'filter'
}

export function ChipToggle({
  label,
  selected,
  onChange,
  variant = 'tag',
  className,
  ...props
}: ChipToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(styles.chip, styles.toggle, variant === 'filter' && styles.filter, className)}
      onClick={() => {
        onChange(!selected)
      }}
      {...props}
    >
      {selected && <Icon name="check" size={variant === 'filter' ? 14 : 16} strokeWidth={2.5} />}
      {label}
    </button>
  )
}
