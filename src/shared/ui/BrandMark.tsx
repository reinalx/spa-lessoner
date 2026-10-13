import styles from './BrandMark.module.css'

export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <span className={styles.brand} style={{ fontSize: size }}>
      Lessoner<span className={styles.dot}>.</span>
    </span>
  )
}
