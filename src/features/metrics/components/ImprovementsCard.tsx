import { cx } from '@/shared/ui'
import type { ImprovedTag } from '../model/errorsByTagView'
import styles from './highlights.module.css'
import { TagLink } from './TagLink'

interface ImprovementsCardProps {
  tags: readonly ImprovedTag[]
  noImprovement: string
  onOpen: (tagIds: string[]) => void
}

export function ImprovementsCard({ tags, noImprovement, onOpen }: ImprovementsCardProps) {
  return (
    <div className={cx(styles.card, styles.light)}>
      <h3 className={styles.heading}>
        <span aria-hidden="true" className={cx(styles.dot, styles.success)} />
        Lo que he mejorado
      </h3>
      {tags.map(({ key, name, phrase, before, after, label, tagIds }) => (
        <div key={key} className={styles.row}>
          <TagLink
            label={label}
            className={styles.link}
            onOpen={() => {
              onOpen(tagIds)
            }}
          >
            <span className={styles.text}>
              <span className={styles.name}>{name}</span>
              <span className={styles.phrase}>{phrase}</span>
            </span>
            <span className={styles.before}>{before} →</span>
            <span className={cx(styles.count, styles.after)}>{after}</span>
          </TagLink>
        </div>
      ))}
      {tags.length === 0 && <p className={styles.none}>{noImprovement}</p>}
    </div>
  )
}
