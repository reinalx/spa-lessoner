import type { BadgeTone } from '@/shared/ui'
import type { ClassSessionOverview } from '../api/classSessionsApi'
import { countLabel } from './classSessionEntries'

export interface ClassBadge {
  tone: BadgeTone
  label: string
}

type Counts = Pick<
  ClassSessionOverview,
  'entryCount' | 'errorCount' | 'improvementCount' | 'pendingCount'
>

export function pendingBadgeLabel(count: number): string {
  return `${count.toString()} ${count === 1 ? 'pendiente' : 'pendientes'}`
}

export function classBadges(counts: Counts): ClassBadge[] {
  const badges: ClassBadge[] = []
  if (counts.errorCount > 0) {
    badges.push({ tone: 'error', label: countLabel(counts.errorCount, 'error') })
  }
  if (counts.improvementCount > 0) {
    badges.push({ tone: 'improvement', label: countLabel(counts.improvementCount, 'improvement') })
  }
  if (counts.entryCount === 0) badges.push({ tone: 'success', label: 'Sin errores' })
  if (counts.pendingCount > 0) {
    badges.push({ tone: 'pending', label: pendingBadgeLabel(counts.pendingCount) })
  }
  return badges
}
