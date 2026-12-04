import { cx, DESKTOP_QUERY, Icon, Skeleton, useMediaQuery } from '@/shared/ui'
import { formatEntryCount } from '../model/formatEntryCount'
import type { TagOverview } from '../model/tag'
import styles from './TagsList.module.css'

const SKELETON_WIDTHS = ['52%', '38%', '61%', '44%', '56%', '33%']

interface TagsListProps {
  tags: readonly TagOverview[]
  onOpen: (tag: TagOverview) => void
}

export function TagsList({ tags, onOpen }: TagsListProps) {
  const desktop = useMediaQuery(DESKTOP_QUERY)

  return (
    <ul aria-label="Mis etiquetas" className={styles.list}>
      {tags.map((tag) => (
        <li key={tag.id} className={styles.item}>
          <button
            type="button"
            className={styles.row}
            onClick={() => {
              onOpen(tag)
            }}
          >
            <span className={styles.name}>{tag.name}</span>
            <span className={styles.count}>{formatEntryCount(tag.entryCount)}</span>
            <Icon name={desktop ? 'edit' : 'chevron'} size={18} />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function TagsListSkeleton() {
  return (
    <div role="status" aria-label="Cargando etiquetas" className={styles.list}>
      {SKELETON_WIDTHS.map((width) => (
        <div key={width} className={cx(styles.item, styles.row)}>
          <span className={styles.name}>
            <Skeleton width={width} height="14px" radius="6px" />
          </span>
          <Skeleton width="64px" height="12px" radius="6px" />
        </div>
      ))}
    </div>
  )
}
