import { Skeleton } from '@/shared/ui'
import type { TagOverview } from '../model/tag'
import styles from './TagsList.module.css'

const SKELETON_WIDTHS = ['52%', '38%', '61%', '44%', '56%', '33%']

interface TagsListProps {
  tags: readonly TagOverview[]
  onOpen: (tag: TagOverview) => void
}

export function TagsList({ tags, onOpen }: TagsListProps) {
  return (
    <ul aria-label="Mis etiquetas" className={styles.list}>
      {tags.map((tag) => (
        <li key={tag.id} className={styles.item}>
          <button
            type="button"
            className={styles.row}
            aria-label={`${tag.name}, ${entriesLabel(tag.entryCount)}`}
            onClick={() => {
              onOpen(tag)
            }}
          >
            <span className={styles.name}>{tag.name}</span>
            <span className={styles.count}>{tag.entryCount}</span>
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
        <div key={width} className={styles.item}>
          <span className={styles.row}>
            <span className={styles.name}>
              <Skeleton width={width} height="12px" radius="6px" />
            </span>
            <Skeleton width="20px" height="12px" radius="6px" />
          </span>
        </div>
      ))}
    </div>
  )
}

function entriesLabel(count: number): string {
  return count === 1 ? '1 entrada' : `${String(count)} entradas`
}
