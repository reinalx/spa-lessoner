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
import styles from './Popover.module.css'

interface PopoverProps extends Omit<ComponentProps<'div'>, 'ref' | 'children' | 'onKeyDown'> {
  open: boolean
  onClose: () => void
  anchor: ReactNode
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
  returnFocusTo,
  panelRef,
  containerClassName,
  className,
  onKeyDown,
  children,
  ...panelProps
}: PopoverProps) {
  const containerRef = useRef<HTMLDivElement>(null)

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
      {open && (
        <div
          {...panelProps}
          ref={panelRef}
          className={cx(styles.panel, className)}
          onKeyDown={handleKeyDown}
        >
          {children}
        </div>
      )}
    </div>
  )
}
