import styles from './progress.module.css'

export function SectionSkeleton() {
  return (
    <div aria-hidden="true" className={styles.skeleton}>
      <span className={styles.skeletonTitle} />
      <div className={styles.skeletonCard}>
        <span className={styles.skeletonLine} />
        <div className={styles.skeletonBars}>
          {[1, 2, 3, 4, 5, 6].map((bar) => (
            <span key={bar} />
          ))}
        </div>
      </div>
    </div>
  )
}
