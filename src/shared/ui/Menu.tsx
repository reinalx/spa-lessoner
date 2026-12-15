import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cx } from './cx'
import { Popover } from './Popover'
import styles from './Menu.module.css'

interface MenuProps {
  label: string
  icon: ReactNode
  children: (close: () => void) => ReactNode
}

export function Menu({ label, icon, children }: MenuProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const close = useCallback(() => {
    setOpen(false)
  }, [])

  useEffect(() => {
    if (open) items(listRef.current)[0]?.focus()
  }, [open])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const entries = items(listRef.current)
    const current = entries.indexOf(document.activeElement as HTMLElement)
    const moves: Record<string, number> = {
      ArrowDown: (current + 1) % entries.length,
      ArrowUp: (current - 1 + entries.length) % entries.length,
      Home: 0,
      End: entries.length - 1,
    }

    if (event.key in moves) {
      event.preventDefault()
      entries[moves[event.key] ?? 0]?.focus()
    }
  }

  return (
    <Popover
      open={open}
      onClose={close}
      align="end"
      returnFocusTo={triggerRef}
      panelRef={listRef}
      id={menuId}
      role="menu"
      aria-label={label}
      className={styles.menu}
      onKeyDown={handleKeyDown}
      anchor={
        <button
          ref={triggerRef}
          type="button"
          className={cx(styles.trigger, open && styles.triggerOpen)}
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => {
            setOpen((current) => !current)
          }}
        >
          {icon}
        </button>
      }
    >
      {children(close)}
    </Popover>
  )
}

function items(list: HTMLElement | null): HTMLElement[] {
  return Array.from(list?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
}

interface MenuItemProps extends Omit<ComponentProps<'button'>, 'role' | 'type' | 'children'> {
  icon: ReactNode
  label: string
  description?: string
  busy?: boolean
  tone?: 'danger'
  compact?: boolean
  trailing?: ReactNode
}

export function MenuItem({
  icon,
  label,
  description,
  busy = false,
  tone,
  compact = false,
  trailing,
  onClick,
  ...props
}: MenuItemProps) {
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      className={cx(styles.item, compact && styles.compact, tone && styles[tone])}
      aria-disabled={busy || undefined}
      onClick={busy ? undefined : onClick}
    >
      {icon}
      <span className={styles.itemText}>
        <span className={styles.itemLabel}>{label}</span>
        {description && (
          <>
            {' '}
            <span className={styles.itemDescription}>{description}</span>
          </>
        )}
      </span>
      {trailing && <span className={styles.trailing}>{trailing}</span>}
    </button>
  )
}

export function MenuSeparator() {
  return <div role="separator" className={styles.separator} />
}
