import { useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { DESKTOP_QUERY, Icon, Popover, useMediaQuery } from '@/shared/ui'
import { ClassSessionOptions } from './ClassSessionOptions'
import styles from './ClassSessionPicker.module.css'

interface ClassSessionPickerProps {
  open: boolean
  value: string | null
  onSelect: (classSessionId: string | null) => void
  onClose: () => void
  returnFocusTo: RefObject<HTMLElement | null>
  anchor: ReactNode
  offerNewClass?: boolean
}

export function ClassSessionPicker({
  open,
  value,
  onSelect,
  onClose,
  returnFocusTo,
  anchor,
  offerNewClass = false,
}: ClassSessionPickerProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const options = (
    <ClassSessionOptions
      value={value}
      onSelect={onSelect}
      newClassOption={offerNewClass && !desktop}
    />
  )

  if (desktop) {
    return (
      <Popover
        open={open}
        onClose={onClose}
        returnFocusTo={returnFocusTo}
        anchor={anchor}
        role="region"
        aria-label="¿De qué clase es?"
        className={styles.popover}
      >
        {options}
      </Popover>
    )
  }
  return (
    <>
      {anchor}
      {open && (
        <SheetPanel onClose={onClose} returnFocusTo={returnFocusTo}>
          {options}
        </SheetPanel>
      )}
    </>
  )
}

interface SheetPanelProps {
  onClose: () => void
  returnFocusTo: RefObject<HTMLElement | null>
  children: ReactNode
}

function SheetPanel({ onClose, returnFocusTo, children }: SheetPanelProps) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = panel.current?.offsetParent
    if (container) container.scrollTop = 0
  }, [])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    onClose()
    returnFocusTo.current?.focus()
  }

  return (
    <div
      ref={panel}
      className={styles.panel}
      role="region"
      aria-label="¿De qué clase es?"
      onKeyDown={handleKeyDown}
    >
      <header className={styles.header}>
        <button
          type="button"
          className={styles.back}
          onClick={() => {
            onClose()
            returnFocusTo.current?.focus()
          }}
        >
          <Icon name="back" size={20} />
          Volver
        </button>
        <h3 className={styles.title}>¿De qué clase es?</h3>
      </header>
      {children}
    </div>
  )
}
