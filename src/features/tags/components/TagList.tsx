import type { TextRange } from '@/shared/ui'
import type { Tag } from '../model/tag'
import { TagChip } from './TagChip'
import styles from './TagList.module.css'

interface TagListProps {
  tags: readonly Tag[]
  highlights?: ReadonlyMap<string, readonly TextRange[]>
}

export function TagList({ tags, highlights }: TagListProps) {
  if (tags.length === 0) return null

  return (
    <ul className={styles.list} aria-label="Etiquetas">
      {tags.map((tag) => (
        <li key={tag.id}>
          <TagChip tag={tag} ranges={highlights?.get(tag.id)} />
        </li>
      ))}
    </ul>
  )
}
