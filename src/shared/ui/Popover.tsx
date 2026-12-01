import {
  useEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { cx } from './cx'
import { EXIT_MS } from './motion'
import { usePresence } from './usePresence'
import styles from './Popover.module.css'

interface PopoverProps extends Omit<ComponentProps<'div'>, 'ref' | 'children' | 'onKeyDown'> {
  open: boolean
  onClose: () => void
  anchor: ReactNode
  align?: 'start' | 'end'
  returnFocusTo?: RefObject<HTMLElement | null>
  panelRef?: Ref<HTMLDivElement>
  containerClassName?: string
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
  children: ReactNode
}

export function Popover({
  open,
  onClose,
  anchor,
  align = 'start',
  returnFocusTo,
  panelRef,
  containerClassName,
  className,
  onKeyDown,
  children,
  ...panelProps
}: PopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mounted = usePresence(open, EXIT_MS.popover)

  useEffect(() => {
    if (!open) return
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) onClose()
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
    }
  }, [open, onClose])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onClose()
      returnFocusTo?.current?.focus()
    } else if (event.key === 'Tab') {
      onClose()
    }
  }

  return (
    <div ref={containerRef} className={cx(styles.container, containerClassName)}>
      {anchor}
      {mounted && (
        <div
          {...panelProps}
          ref={panelRef}
          className={cx(styles.panel, styles[align], className)}
          data-state={open ? 'open' : 'closed'}
          inert={!open}
          onKeyDown={handleKeyDown}
        >
          {children}
        </div>
      )}
    </div>
  )
}
