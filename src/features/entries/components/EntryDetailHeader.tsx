import { Icon, type IconName } from '@/shared/ui'
import styles from './EntryDetail.module.css'

interface HeaderButtonProps {
  icon: IconName
  label: string
  shortcut?: string
  title?: string
  disabled?: boolean
  onClick: () => void
}

export function HeaderButton({
  icon,
  label,
  shortcut,
  title,
  disabled,
  onClick,
}: HeaderButtonProps) {
  const name = shortcut ? `${label} (${shortcut})` : label

  return (
    <button
      type="button"
      className={styles.iconButton}
      aria-label={name}
      title={title ?? (shortcut ? name : undefined)}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name={icon} size={22} />
    </button>
  )
}
