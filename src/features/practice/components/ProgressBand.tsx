import { LevelLadder } from './LevelLadder'
import { MasteredCard } from './MasteredCard'
import styles from './ProgressBand.module.css'

export function ProgressBand({ mastered }: { mastered: number }) {
  return (
    <div className={styles.band}>
      <MasteredCard count={mastered} />
      <LevelLadder />
    </div>
  )
}
