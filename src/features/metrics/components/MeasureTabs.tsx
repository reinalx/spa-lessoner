import { useRef, type CSSProperties, type KeyboardEvent } from 'react'
import type { Measure } from '../model/chartGeometry'
import styles from './MeasureTabs.module.css'

const TABS: readonly { measure: Measure; label: string }[] = [
  { measure: 'average', label: 'Media por clase' },
  { measure: 'bars', label: 'Errores y mejoras' },
]

interface MeasureTabsProps {
  value: Measure
  panelId: string
  onChange: (measure: Measure) => void
}

export function MeasureTabs({ value, panelId, onChange }: MeasureTabsProps) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const selected = TABS.findIndex(({ measure }) => measure === value)

  const move = (event: KeyboardEvent, from: number) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    const next = (from + step + TABS.length) % TABS.length
    const tab = TABS[next]
    if (!tab) return
    tabs.current[next]?.focus()
    onChange(tab.measure)
  }

  return (
    <div
      role="tablist"
      aria-label="Medida"
      className={styles.tabs}
      style={{ '--selected': selected } as CSSProperties}
    >
      {TABS.map(({ measure, label }, index) => (
        <button
          key={measure}
          ref={(tab) => {
            tabs.current[index] = tab
          }}
          type="button"
          role="tab"
          aria-selected={index === selected}
          aria-controls={panelId}
          tabIndex={index === selected ? 0 : -1}
          className={styles.tab}
          onClick={() => {
            onChange(measure)
          }}
          onKeyDown={(event) => {
            move(event, index)
          }}
        >
          {label}
        </button>
      ))}
      <span aria-hidden="true" className={styles.underline} />
    </div>
  )
}
