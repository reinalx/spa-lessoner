import { cx } from '@/shared/ui'
import type { TopTag } from '../model/errorsByTagView'
import styles from './highlights.module.css'
import { TagLink } from './TagLink'

interface MostErrorsCardProps {
  tags: readonly TopTag[]
  onOpen: (tagIds: string[]) => void
}

export function MostErrorsCard({ tags, onOpen }: MostErrorsCardProps) {
  return (
    <div className={cx(styles.card, styles.dark)}>
      <h3 className={styles.heading}>
        <span aria-hidden="true" className={cx(styles.dot, styles.marker)} />
        Dónde más fallo
      </h3>
      {tags.map(({ key, position, name, count, unit, label, tagIds }) => (
        <div key={key} className={styles.row}>
          <TagLink
            label={label}
            className={styles.link}
            onOpen={() => {
              onOpen(tagIds)
            }}
          >
            <span aria-hidden="true" className={styles.position}>
              {position}
            </span>
            <span className={styles.name}>{name}</span>
            <span className={styles.count}>{count}</span>
            <span className={styles.unit}>{unit}</span>
          </TagLink>
        </div>
      ))}
    </div>
  )
}
