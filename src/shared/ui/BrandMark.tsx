import styles from './BrandMark.module.css'

/** The "Lessoner." wordmark: the period highlighted with the marker, as in the app icon. */
export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <span className={styles.brand} style={{ fontSize: size }}>
      Lessoner<span className={styles.dot}>.</span>
    </span>
  )
}
