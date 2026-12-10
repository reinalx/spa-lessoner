import { Icon } from '@/shared/ui'
import styles from './RangeLine.module.css'

interface RangeLineProps {
  period: string
  comparison: string
  onChange?: () => void
}

export function RangeLine({ period, comparison, onChange }: RangeLineProps) {
  const dates = (
    <>
      <strong>{period}</strong> <span className={styles.comparison}>frente a {comparison}</span>
    </>
  )
  if (!onChange) return <p className={styles.line}>{dates}</p>

  return (
    <button type="button" className={styles.button} onClick={onChange}>
      <Icon name="calendar" size={18} />
      <span className={styles.dates}>{dates}</span>
      <span className={styles.change}>Cambiar</span>
    </button>
  )
}
