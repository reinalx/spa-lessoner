import { useId, useState, type ReactNode } from 'react'
import { Button, cx, DESKTOP_QUERY, Icon, Sheet, useMediaQuery } from '@/shared/ui'
import type { DayRange } from '../model/periods'
import { datedDay } from '../model/rangeLabel'
import { EARLIEST_DAY, reviewDraft, type RangeDraft } from '../model/rangeDraft'
import styles from './DateRangeSheet.module.css'

interface DateRangeSheetProps {
  open: boolean
  today: string
  initial: RangeDraft
  onClose: () => void
  onApply: (period: DayRange, comparison: DayRange, comparisonEdited: boolean) => void
}

export function DateRangeSheet({ open, today, initial, onClose, onApply }: DateRangeSheetProps) {
  const formId = useId()
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const [draft, setDraft] = useState(initial)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(initial)
  }
  const { period, comparison, edited, ready, differentLength } = reviewDraft(draft)
  const longest = Math.max(period.days, comparison.days, 1)

  const apply = (
    <Button
      type="submit"
      form={formId}
      size={desktop ? 'medium' : 'large'}
      fullWidth={!desktop}
      disabled={!ready}
    >
      Ver métricas
    </Button>
  )

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Elegir fechas"
      closeLabel="Cerrar sin cambiar"
      footer={
        desktop ? (
          <div className={styles.actions}>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            {apply}
          </div>
        ) : (
          apply
        )
      }
    >
      <form
        id={formId}
        className={styles.form}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (!ready) return
          onApply(period.range, comparison.range, edited)
        }}
      >
        <RangeFields
          legend="Periodo"
          range={period.range}
          reversed={period.reversed}
          today={today}
          onChange={(range) => {
            setDraft((current) => ({ ...current, period: range }))
          }}
        />
        <RangeFields
          legend="Comparar con"
          range={comparison.range}
          reversed={comparison.reversed}
          automatic={!edited}
          today={today}
          onChange={(range) => {
            setDraft((current) => ({ ...current, comparison: range }))
          }}
        >
          <div className={styles.note}>
            <span>{comparisonNote(edited, period.days, comparison.range, today)}</span>
            {edited && (
              <button
                type="button"
                className={styles.reset}
                onClick={() => {
                  setDraft((current) => ({ ...current, comparison: null }))
                }}
              >
                Usar la automática
              </button>
            )}
          </div>
        </RangeFields>
        <section className={styles.lengths} aria-label="Duración de los dos tramos">
          <Length label="Periodo" days={period.days} longest={longest} />
          <Length label="Comparación" days={comparison.days} longest={longest} />
        </section>
        {differentLength && (
          <div role="status" className={styles.warning}>
            <Icon name="warning" size={18} />
            <span>
              <strong>Los tramos no duran lo mismo.</strong> Verás la media y la proporción
              comparadas, pero no si el total de errores va a mejor o a peor.
            </span>
          </div>
        )}
      </form>
    </Sheet>
  )
}

function comparisonNote(
  edited: boolean,
  periodDays: number,
  { from, to }: DayRange,
  today: string,
): string {
  if (edited) return 'Fechas elegidas por ti.'
  if (periodDays === 0) return 'Se rellena cuando el periodo es correcto.'
  if (periodDays === 1) return `Automática: el día anterior (${datedDay(to, today)}).`
  const range = `${datedDay(from, today)} – ${datedDay(to, today)}`
  return `Automática: los ${String(periodDays)} días anteriores (${range}).`
}

interface RangeFieldsProps {
  legend: string
  range: DayRange
  reversed: boolean
  automatic?: boolean
  today: string
  onChange: (range: DayRange) => void
  children?: ReactNode
}

function RangeFields({
  legend,
  range,
  reversed,
  automatic = false,
  today,
  onChange,
  children,
}: RangeFieldsProps) {
  const fromId = useId()
  const toId = useId()
  const errorId = useId()
  const fields = [
    { id: fromId, label: 'Desde', field: 'from' },
    { id: toId, label: 'Hasta', field: 'to' },
  ] as const

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.fields}>
        {fields.map(({ id, label, field }) => (
          <label key={field} className={styles.field} htmlFor={id}>
            <span>{label}</span>
            <input
              id={id}
              type="date"
              className={cx(styles.date, automatic && styles.automatic)}
              value={range[field]}
              min={EARLIEST_DAY}
              max={today}
              aria-invalid={(reversed && field === 'from') || undefined}
              aria-describedby={reversed && field === 'from' ? errorId : undefined}
              onChange={(event) => {
                const { value } = event.target
                if (value <= today) onChange({ ...range, [field]: value })
              }}
            />
          </label>
        ))}
      </div>
      {reversed && (
        <p id={errorId} role="alert" className={styles.error}>
          <Icon name="alert" size={16} />
          «Desde» tiene que ser anterior a «Hasta».
        </p>
      )}
      {children}
    </fieldset>
  )
}

function Length({ label, days, longest }: { label: string; days: number; longest: number }) {
  return (
    <div className={styles.length}>
      <span className={styles.lengthLabel}>{label}</span>
      <span className={styles.track} aria-hidden="true">
        <span style={{ transform: `scaleX(${String(days / longest)})` }} />
      </span>
      <span className={styles.lengthValue}>
        {days === 0 ? '—' : `${String(days)} ${days === 1 ? 'día' : 'días'}`}
      </span>
    </div>
  )
}
