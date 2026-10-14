import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cx } from './cx'
import styles from './Menu.module.css'

interface MenuProps {
  label: string
  icon: ReactNode
  children: (close: () => void) => ReactNode
}

export function Menu({ label, icon, children }: MenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const close = () => {
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    items(listRef.current)[0]?.focus()

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
    }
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
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} className={styles.container}>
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
      {open && (
        <div
          ref={listRef}
          id={menuId}
          role="menu"
          aria-label={label}
          className={styles.menu}
          onKeyDown={handleKeyDown}
        >
          {children(close)}
        </div>
      )}
    </div>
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
}

export function MenuItem({
  icon,
  label,
  description,
  busy = false,
  onClick,
  ...props
}: MenuItemProps) {
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      className={styles.item}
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
    </button>
  )
}
