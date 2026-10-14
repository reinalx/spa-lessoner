import type { Tag } from '../model/tag'
import { TagChip } from './TagChip'
import styles from './TagList.module.css'

export function TagList({ tags }: { tags: readonly Tag[] }) {
  if (tags.length === 0) return null

  return (
    <ul className={styles.list} aria-label="Etiquetas">
      {tags.map((tag) => (
        <li key={tag.id}>
          <TagChip tag={tag} />
        </li>
      ))}
    </ul>
  )
}
