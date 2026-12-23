import styles from './PracticeList.module.css'

export function ListSkeleton({ label, rows }: { label: string; rows: number }) {
  return (
    <div role="status" aria-label={label} className={styles.skeleton}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} aria-hidden="true" className={styles.skeletonRow}>
          <span className={styles.skeletonFigure} />
          <span className={styles.skeletonTexts}>
            <span />
            <span />
          </span>
        </div>
      ))}
    </div>
  )
}
