import { useState, type ReactNode } from 'react'
import { ActiveClassNotice } from '@/features/class-sessions'
import { useOpenEntriesInPeriod } from '@/features/entries'
import { Button, DESKTOP_QUERY, EmptyState, Icon, LoadFailure, useMediaQuery } from '@/shared/ui'
import { AverageCard } from '../components/AverageCard'
import { DateRangeSheet } from '../components/DateRangeSheet'
import { ErrorsByTagSection } from '../components/ErrorsByTagSection'
import { EvolutionSection } from '../components/EvolutionSection'
import { MetricsSkeleton } from '../components/MetricsSkeleton'
import { PeriodSwitch } from '../components/PeriodSwitch'
import { RangeLine } from '../components/RangeLine'
import { RatioCard } from '../components/RatioCard'
import { TotalCards } from '../components/TotalCards'
import { useErrorsByTag } from '../hooks/useErrorsByTag'
import { useMetricsEvolution } from '../hooks/useMetricsEvolution'
import { useMetricsSummary } from '../hooks/useMetricsSummary'
import { evolutionGranularity, selectionLabel } from '../model/evolutionGranularity'
import type { PeriodChoice } from '../model/periods'
import { rangeLabel } from '../model/rangeLabel'
import { summaryView } from '../model/summaryView'
import styles from './MetricsPage.module.css'

export function MetricsPage({ emptyAction }: { emptyAction?: ReactNode }) {
  const [choice, setChoice] = useState<PeriodChoice>({ kind: 'preset', preset: 'month' })
  const [choosingDates, setChoosingDates] = useState(false)
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const { summary, query, today, period, comparison, timeZone } = useMetricsSummary(choice)
  const errorsByTag = useErrorsByTag(query)
  const evolution = useMetricsEvolution({
    period,
    granularity: evolutionGranularity(choice, period),
    timeZone,
  })
  const openEntries = useOpenEntriesInPeriod()

  const openDates = () => {
    setChoosingDates(true)
  }
  const closeDates = () => {
    setChoosingDates(false)
  }
  const periodSwitch = (
    <PeriodSwitch
      value={choice.kind === 'preset' ? choice.preset : null}
      onChange={(preset) => {
        setChoice({ kind: 'preset', preset })
      }}
    />
  )

  return (
    <div className={styles.page}>
      {desktop ? (
        <header className={styles.header}>
          <h1 className={styles.title}>Métricas</h1>
          <div className={styles.controls}>
            <div className={styles.switch}>{periodSwitch}</div>
            <Button
              variant="secondary"
              size="large"
              className={styles.dates}
              icon={<Icon name="calendar" size={18} />}
              onClick={openDates}
            >
              Elegir fechas
            </Button>
          </div>
        </header>
      ) : (
        <>
          <ActiveClassNotice detail="Entra en la media cuando la termines" />
          {periodSwitch}
        </>
      )}
      <RangeLine
        period={rangeLabel(period, today)}
        comparison={rangeLabel(comparison, today)}
        onChange={desktop ? undefined : openDates}
      />
      <Summary query={summary} today={today} emptyAction={emptyAction} />
      <EvolutionSection
        query={evolution}
        today={today}
        selectionLabel={selectionLabel(choice, today)}
        onOpenEntries={openEntries}
      />
      {evolution.data?.periods.length !== 0 && (
        <ErrorsByTagSection
          query={errorsByTag}
          today={today}
          period={period}
          comparison={comparison}
          onOpenEntries={openEntries}
        />
      )}
      <DateRangeSheet
        open={choosingDates}
        today={today}
        initial={{
          period,
          comparison: choice.kind === 'custom' && choice.comparisonEdited ? comparison : null,
        }}
        onClose={closeDates}
        onApply={(newPeriod, newComparison, comparisonEdited) => {
          setChoice({
            kind: 'custom',
            period: newPeriod,
            comparison: newComparison,
            comparisonEdited,
          })
          closeDates()
        }}
      />
    </div>
  )
}

interface SummaryProps {
  query: ReturnType<typeof useMetricsSummary>['summary']
  today: string
  emptyAction?: ReactNode
}

function Summary({ query, today, emptyAction }: SummaryProps) {
  const { data, isError, refetch } = query

  if (!data) {
    if (!isError) return <MetricsSkeleton />
    return (
      <LoadFailure
        variant="inline"
        message="No se han podido cargar las métricas."
        onRetry={() => void refetch()}
      />
    )
  }

  const view = summaryView(data, rangeLabel(data.comparisonPeriod, today))
  if (view.isEmpty) {
    return (
      <EmptyState
        icon="metrics"
        title="Nada apuntado en este periodo"
        description="Prueba con otro periodo, o apunta tu próximo error en clase."
        action={emptyAction}
      />
    )
  }

  return (
    <div className={styles.cards}>
      <AverageCard average={view.average} />
      <div className={styles.column}>
        <RatioCard ratio={view.ratio} />
        <TotalCards totals={view.totals} />
      </div>
    </div>
  )
}
