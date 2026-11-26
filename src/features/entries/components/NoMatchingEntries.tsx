import { EmptyState } from '@/shared/ui'
import styles from './NoMatchingEntries.module.css'

export function NoMatchingEntries({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      className={styles.noMatching}
      tone="neutral"
      icon="filter"
      title="Ninguna entrada con estos filtros"
      description="Prueba con otro periodo o quita alguno de los filtros."
      action={
        <button type="button" className={styles.clear} onClick={onClear}>
          Quitar filtros
        </button>
      }
    />
  )
}
