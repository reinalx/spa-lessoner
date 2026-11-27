import { useId } from 'react'
import { cx } from '@/shared/ui'
import type { PeriodFilter } from '../model/entryFilters'
import styles from './CustomRange.module.css'

interface CustomRangeProps {
  range: { from: string | null; to: string | null }
  onChange: (period: PeriodFilter) => void
  variant?: 'sheet' | 'menu'
}

export function CustomRange({ range, onChange, variant = 'sheet' }: CustomRangeProps) {
  const fromId = useId()
  const toId = useId()
  const set = (changes: Partial<CustomRangeProps['range']>) => {
    onChange({ preset: 'custom', ...range, ...changes })
  }

  return (
    <div className={cx(styles.range, variant === 'menu' && styles.menuRange)}>
      <label className={styles.dateField} htmlFor={fromId}>
        <span>Desde</span>
        <input
          id={fromId}
          type="date"
          className={styles.date}
          value={range.from ?? ''}
          max={range.to ?? undefined}
          onChange={(event) => {
            if (event.target.validity.valid) set({ from: event.target.value || null })
          }}
        />
      </label>
      <label className={styles.dateField} htmlFor={toId}>
        <span>Hasta</span>
        <input
          id={toId}
          type="date"
          className={styles.date}
          value={range.to ?? ''}
          min={range.from ?? undefined}
          onChange={(event) => {
            if (event.target.validity.valid) set({ to: event.target.value || null })
          }}
        />
      </label>
    </div>
  )
}
