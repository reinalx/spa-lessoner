import styles from './MistakeExample.module.css'

export function MistakeExample() {
  return (
    <div className={styles.example} aria-hidden="true">
      <s className={styles.mistake}>I have learned a lot of my mistakes.</s>
      <span>
        I have learned a lot <span className={styles.highlight}>from</span> my mistakes.
      </span>
    </div>
  )
}
