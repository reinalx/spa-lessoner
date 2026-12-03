import type { ClassSessionOverview } from '../api/classSessionsApi'
import { countLabel } from './classSessionEntries'

type Counts = Pick<
  ClassSessionOverview,
  'entryCount' | 'errorCount' | 'improvementCount' | 'pendingCount'
>

export function classSummaryLine(counts: Counts): string {
  const { entryCount, errorCount, improvementCount, pendingCount } = counts
  return [
    errorCount > 0 && countLabel(errorCount, 'error'),
    improvementCount > 0 && countLabel(improvementCount, 'improvement'),
    entryCount === 0 && 'Sin errores',
    pendingCount > 0 &&
      `${pendingCount.toString()} ${pendingCount === 1 ? 'pendiente' : 'pendientes'}`,
  ]
    .filter(Boolean)
    .join(' · ')
}
