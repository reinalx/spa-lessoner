import { DESKTOP_QUERY, useMediaQuery } from '@/shared/ui'
import styles from './LevelLadder.module.css'

const STEPS = [
  { level: 1, interval: '1 día', height: 6 },
  { level: 2, interval: '3 días', height: 10 },
  { level: 3, interval: '7 días', height: 14 },
  { level: 4, interval: '14 días', height: 18 },
  { level: 5, interval: '30 días', height: 22 },
] as const

const MASTERED = { interval: '60 días', height: 26 } as const

export function LevelLadder() {
  const desktop = useMediaQuery(DESKTOP_QUERY)
  const steps = [
    ...STEPS.map(({ level, interval, height }) => ({
      name: `${desktop ? 'Nivel ' : 'N'}${level.toString()}`,
      interval,
      height,
      mastered: false,
    })),
    { name: 'Dominada', ...MASTERED, mastered: true },
  ]

  return (
    <div className={styles.ladder}>
      <span className={styles.title}>Cada acierto la aleja un poco más</span>
      <ol aria-label="Cuándo vuelve cada entrada según su nivel" className={styles.steps}>
        {steps.map((step) => (
          <li key={step.name} className={styles.step}>
            <span
              aria-hidden="true"
              className={step.mastered ? styles.masteredBar : styles.bar}
              style={{ height: step.height }}
            />
            <span className={styles.text}>
              <span className={styles.name}>{step.name}</span>
              <span className={styles.interval}>{step.interval}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
