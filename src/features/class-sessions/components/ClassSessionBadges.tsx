import { Badge } from '@/shared/ui'
import type { ClassSessionOverview } from '../api/classSessionsApi'
import { classBadges } from '../model/classBadges'
import styles from './ClassSessionBadges.module.css'

export function ClassSessionBadges({ overview }: { overview: ClassSessionOverview }) {
  const badges = classBadges(overview)
  if (badges.length === 0) return null

  return (
    <ul className={styles.badges}>
      {badges.map(({ tone, label }) => (
        <li key={tone}>
          <Badge tone={tone}>{label}</Badge>
        </li>
      ))}
    </ul>
  )
}
