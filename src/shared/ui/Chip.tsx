import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import { cx } from './cx'
import { Icon } from './Icon'
import type { TagColor } from './tagColors'
import styles from './Chip.module.css'

function colorStyle(color: TagColor | undefined): CSSProperties | undefined {
  return color && { background: color.background, color: color.foreground }
}

/** A tag shown as a pill. */
export function Chip({ label, tagColor }: { label: string; tagColor?: TagColor }) {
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
  /** Colors used while selected. */
  tagColor?: TagColor
}

/** A selectable tag (e.g. in the tag picker or the filters). */
export function ChipToggle({
  label,
  selected,
  onChange,
  tagColor,
  className,
  ...props
}: ChipToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(styles.chip, styles.toggle, className)}
      style={selected ? colorStyle(tagColor) : undefined}
      onClick={() => {
        onChange(!selected)
      }}
      {...props}
    >
      {selected && <Icon name="check" size={16} strokeWidth={2.5} />}
      {label}
    </button>
  )
}
