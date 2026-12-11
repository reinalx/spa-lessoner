import { useId } from 'react'
import { DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import type { useErrorsByTag } from '../hooks/useErrorsByTag'
import { errorsByTagSubtitle, errorsByTagView } from '../model/errorsByTagView'
import type { DayRange } from '../model/periods'
import { rangeLabel } from '../model/rangeLabel'
import { ErrorsByTagSkeleton } from './ErrorsByTagSkeleton'
import styles from './ErrorsByTagSection.module.css'
import { ImprovementsCard } from './ImprovementsCard'
import { MostErrorsCard } from './MostErrorsCard'
import { NoErrorsCard } from './NoErrorsCard'
import { SectionFailure } from './SectionFailure'
import { TagRanking } from './TagRanking'

interface ErrorsByTagSectionProps {
  query: ReturnType<typeof useErrorsByTag>
  today: string
  period: DayRange
  comparison: DayRange
  onOpenEntries: (range: DayRange, narrowedBy: { type: 'ERROR'; tagIds: string[] }) => void
}

export function ErrorsByTagSection({
  query,
  today,
  period,
  comparison,
  onOpenEntries,
}: ErrorsByTagSectionProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const headingId = useId()
  const { data, isError, refetch } = query
  const view =
    data &&
    errorsByTagView(data, {
      periodLabel: rangeLabel(data.period, today),
      comparisonLabel: rangeLabel(data.comparisonPeriod, today),
      desktop,
    })
  const failedSubtitle = () =>
    errorsByTagSubtitle(rangeLabel(period, today), rangeLabel(comparison, today))
  const subtitle = view?.subtitle ?? (isError ? failedSubtitle() : null)

  const content = () => {
    if (!data || !view) {
      if (!isError) return <ErrorsByTagSkeleton />
      return (
        <SectionFailure
          message="No se han podido cargar tus errores por tipo."
          onRetry={() => void refetch()}
        />
      )
    }

    const open = (tagIds: string[]) => {
      onOpenEntries(data.period, { type: 'ERROR', tagIds })
    }
    const highlighted =
      view.empty !== null || view.mostErrors.length > 0 || view.improvements !== null
    return (
      <div className={styles.layout}>
        {highlighted && (
          <div className={styles.highlights}>
            {view.empty && <NoErrorsCard {...view.empty} />}
            {view.mostErrors.length > 0 && <MostErrorsCard tags={view.mostErrors} onOpen={open} />}
            {view.improvements && (
              <ImprovementsCard
                tags={view.improvements}
                noImprovement={view.noImprovement}
                onOpen={open}
              />
            )}
          </div>
        )}
        {view.rows.length > 0 && (
          <div className={styles.ranking}>
            <TagRanking rows={view.rows} hint={view.hint} desktop={desktop} onOpen={open} />
          </div>
        )}
      </div>
    )
  }

  return (
    <section aria-labelledby={headingId} className={styles.section}>
      <div className={styles.header}>
        <h2 id={headingId} className={styles.title}>
          Por tipo de error
        </h2>
        {subtitle === null ? (
          <span aria-hidden="true" className={styles.placeholder} />
        ) : (
          <span className={styles.subtitle}>{subtitle}</span>
        )}
      </div>
      {content()}
    </section>
  )
}
