import { Icon } from '@/shared/ui'
import styles from './EntrySearchButton.module.css'

export function EntrySearchButton() {
  return (
    <button type="button" className={styles.button} aria-label="Buscar">
      <Icon name="search" size={22} />
    </button>
  )
}
