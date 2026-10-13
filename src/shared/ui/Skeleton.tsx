import styles from './Skeleton.module.css'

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
