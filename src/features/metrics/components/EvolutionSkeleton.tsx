import styles from './EvolutionSkeleton.module.css'

const MOBILE_BARS = [70, 62, 58, 50, 44, 38]
const DESKTOP_BARS = [72, 66, 60, 55, 49, 44, 40, 35]

function Bars({ heights }: { heights: readonly number[] }) {
  return (
    <div className={styles.bars}>
      {heights.map((height) => (
        <span key={height} style={{ height: `${String(height)}%` }} />
      ))}
    </div>
  )
}

export function EvolutionSkeleton({ desktop }: { desktop: boolean }) {
  return (
    <div role="status" aria-label="Cargando tu evolución" className={styles.skeleton}>
      {desktop ? (
        <>
          <div className={styles.chart}>
            <div className={styles.tabs}>
              <span />
              <span />
            </div>
            <Bars heights={DESKTOP_BARS} />
            <span className={styles.legend} />
          </div>
          <div className={styles.summary}>
            <span />
            <span />
            <span />
            <span />
          </div>
        </>
      ) : (
        <>
          <div className={styles.tabs}>
            <span />
            <span />
          </div>
          <span className={styles.rule} />
          <Bars heights={MOBILE_BARS} />
          <span className={styles.legend} />
          <span className={styles.rule} />
          <div className={styles.trend}>
            <span />
            <span />
          </div>
        </>
      )}
    </div>
  )
}
