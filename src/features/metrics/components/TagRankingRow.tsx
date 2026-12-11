import { cx, Icon } from '@/shared/ui'
import type { TagRow } from '../model/errorsByTagView'
import { TagLink } from './TagLink'
import styles from './TagRanking.module.css'
import { VerdictPill } from './VerdictPill'

export function TagRankingRow({
  tag,
  onOpen,
}: {
  tag: TagRow
  onOpen: (tagIds: string[]) => void
}) {
  const { name, muted, count, share, verdict, before, label, tagIds } = tag

  return (
    <div className={styles.row}>
      <TagLink
        label={label}
        className={cx(styles.link, muted && styles.muted, !verdict && styles.plain)}
        onOpen={() => {
          onOpen(tagIds)
        }}
      >
        <span className={styles.main}>
          <span className={styles.name}>{name}</span>
          <span aria-hidden="true" className={styles.track}>
            <span className={styles.bar} style={{ width: `${String(share)}%` }} />
          </span>
        </span>
        <span className={styles.count}>{count}</span>
        {verdict && (
          <span className={styles.comparison}>
            <VerdictPill verdict={verdict} compact />
            <span className={styles.before}>{before}</span>
          </span>
        )}
        <span className={styles.chevron}>
          <Icon name="chevron" size={16} strokeWidth={2.2} />
        </span>
      </TagLink>
    </div>
  )
}
