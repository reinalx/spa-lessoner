import { useId, useState } from 'react'
import { cx, DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import type { useMetricsEvolution } from '../hooks/useMetricsEvolution'
import type { Measure } from '../model/chartGeometry'
import { evolutionView, type EvolutionView } from '../model/evolutionView'
import type { DayRange } from '../model/periods'
import entrance from './entrance.module.css'
import { EvolutionChart } from './EvolutionChart'
import styles from './EvolutionSection.module.css'
import { EvolutionSkeleton } from './EvolutionSkeleton'
import { MeasureTabs } from './MeasureTabs'
import { PeriodFigures } from './PeriodFigures'
import { SectionFailure } from './SectionFailure'
import { TrendLine } from './TrendLine'

interface EvolutionSectionProps {
  query: ReturnType<typeof useMetricsEvolution>
  today: string
  selectionLabel: string
  onOpenEntries: (range: DayRange) => void
}

export function EvolutionSection({
  query,
  today,
  selectionLabel,
  onOpenEntries,
}: EvolutionSectionProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const headingId = useId()
  const [shownLabel, setShownLabel] = useState(selectionLabel)
  const { data, isError, isPlaceholderData, refetch } = query

  // The previous series stays on screen while the next one loads, and so must its name.
  if (!isPlaceholderData && shownLabel !== selectionLabel) setShownLabel(selectionLabel)

  if (data?.periods.length === 0) return null
  const view = data && evolutionView(data, { today, selectionLabel: shownLabel })

  const content = () => {
    if (view) return <EvolutionCard view={view} desktop={desktop} onOpenEntries={onOpenEntries} />
    if (!isError) return <EvolutionSkeleton desktop={desktop} />
    return (
      <SectionFailure
        message="No se ha podido cargar tu evolución."
        onRetry={() => void refetch()}
      />
    )
  }

  return (
    <section aria-labelledby={headingId} className={cx(styles.section, entrance.fourth)}>
      <div className={styles.header}>
        <h2 id={headingId} className={styles.title}>
          Evolución
        </h2>
        {view && <span className={styles.subtitle}>{view.subtitle}</span>}
        {!view && !isError && <span aria-hidden="true" className={styles.placeholder} />}
      </div>
      {content()}
    </section>
  )
}

interface EvolutionCardProps {
  view: EvolutionView
  desktop: boolean
  onOpenEntries: (range: DayRange) => void
}

function EvolutionCard({ view, desktop, onOpenEntries }: EvolutionCardProps) {
  const panelId = useId()
  const [measure, setMeasure] = useState<Measure>('average')
  const [selection, setSelection] = useState<{ id: string; granularity: string } | null>(null)

  if (selection && selection.granularity !== view.granularity) setSelection(null)
  const selected = view.periods.find(({ id }) => id === selection?.id)
  const select = (id: string | null) => {
    setSelection(id === null ? null : { id, granularity: view.granularity })
  }

  return (
    <div className={styles.card}>
      <div className={styles.charts}>
        <MeasureTabs value={measure} panelId={panelId} onChange={setMeasure} />
        <EvolutionChart
          id={panelId}
          view={view}
          measure={measure}
          selected={selected?.id ?? null}
          onSelect={select}
        />
      </div>
      <div aria-live="polite" className={styles.summary}>
        {selected ? (
          <PeriodFigures
            period={selected}
            granularity={view.granularity}
            onClose={() => {
              select(null)
            }}
            onOpenEntries={onOpenEntries}
          />
        ) : (
          <TrendLine view={view} desktop={desktop} />
        )}
      </div>
    </div>
  )
}
