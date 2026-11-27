import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import type { TagColor } from './tagColors'
import styles from './Chip.module.css'

function colorStyle(color: TagColor | undefined): CSSProperties | undefined {
  return color && { background: color.background, color: color.foreground }
}

export function Chip({ label, tagColor }: { label: ReactNode; tagColor?: TagColor }) {
  return (
    <span className={styles.chip} style={colorStyle(tagColor)}>
      {label}
    </span>
  )
}

interface ChipToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  label: string
  selected: boolean
  onChange: (selected: boolean) => void
  tagColor?: TagColor
  variant?: 'tag' | 'filter'
}

export function ChipToggle({
  label,
  selected,
  onChange,
  tagColor,
  variant = 'tag',
  className,
  ...props
}: ChipToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(styles.chip, styles.toggle, variant === 'filter' && styles.filter, className)}
      style={selected ? colorStyle(tagColor) : undefined}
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
