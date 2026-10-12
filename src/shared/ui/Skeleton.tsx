import styles from './Skeleton.module.css'

/** Placeholder block shown while content loads. Hidden from assistive technology. */
export function Skeleton({
  width,
  height,
  radius,
}: {
  width: string
  height: string
  radius?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={styles.skeleton}
      style={{ width, height, borderRadius: radius }}
    />
  )
}
