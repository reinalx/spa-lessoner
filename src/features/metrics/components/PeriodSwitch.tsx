import { useRef, type CSSProperties, type KeyboardEvent } from 'react'
import type { Preset } from '../model/periods'
import styles from './PeriodSwitch.module.css'

const OPTIONS: readonly { preset: Preset; label: string }[] = [
  { preset: 'week', label: 'Semana' },
  { preset: 'month', label: 'Mes' },
  { preset: 'threeMonths', label: '3 meses' },
  { preset: 'year', label: 'Año' },
]

const STEPS: Partial<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
}

interface PeriodSwitchProps {
  value: Preset | null
  onChange: (preset: Preset) => void
}

export function PeriodSwitch({ value, onChange }: PeriodSwitchProps) {
  const radios = useRef<(HTMLButtonElement | null)[]>([])
  const selected = OPTIONS.findIndex(({ preset }) => preset === value)
  const focusable = Math.max(selected, 0)

  const move = (event: KeyboardEvent, from: number) => {
    const step = STEPS[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = (from + step + OPTIONS.length) % OPTIONS.length
    const option = OPTIONS[next]
    if (!option) return
    radios.current[next]?.focus()
    onChange(option.preset)
  }

  return (
    <div
      role="radiogroup"
      aria-label="Periodo"
      className={styles.switch}
      data-empty={selected === -1 || undefined}
      style={{ '--selected': focusable } as CSSProperties}
    >
      <span aria-hidden="true" className={styles.pill} />
      {OPTIONS.map(({ preset, label }, index) => (
        <button
          key={preset}
          ref={(radio) => {
            radios.current[index] = radio
          }}
          type="button"
          role="radio"
          aria-checked={index === selected}
          tabIndex={index === focusable ? 0 : -1}
          className={styles.option}
          onClick={() => {
            onChange(preset)
          }}
          onKeyDown={(event) => {
            move(event, index)
          }}
        >
          {label}
        </button>
      ))}
      <div aria-hidden="true" className={styles.highlight}>
        {OPTIONS.map(({ preset, label }) => (
          <span key={preset}>{label}</span>
        ))}
      </div>
    </div>
  )
}
