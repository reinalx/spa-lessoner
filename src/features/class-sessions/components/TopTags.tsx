import { TagChip, tagColor } from '@/features/tags'
import type { ClassSessionSummary } from '../api/classSessionsApi'
import { topTagBars } from '../model/classSessionSummary'
import styles from './TopTags.module.css'

export function TopTags({ topTags }: { topTags: ClassSessionSummary['topTags'] }) {
  if (topTags.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="top-tags">
      <h2 id="top-tags" className={styles.title}>
        Etiquetas más repetidas
      </h2>
      <ol className={styles.list}>
        {topTagBars(topTags).map(({ tag, count, width }) => (
          <li key={tag.id} className={styles.item}>
            <TagChip tag={tag} />
            <span className={styles.track} aria-hidden="true">
              <span
                className={styles.bar}
                style={{
                  width: `${width.toString()}%`,
                  background: tagColor(tag.color).foreground,
                }}
              />
            </span>
            <span className={styles.count}>{count}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
