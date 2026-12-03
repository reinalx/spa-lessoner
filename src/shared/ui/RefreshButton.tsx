import { Icon } from './Icon'
import { cx } from './cx'
import styles from './RefreshButton.module.css'

interface RefreshButtonProps {
  refreshing: boolean
  onRefresh: () => unknown
}

export function RefreshButton({ refreshing, onRefresh }: RefreshButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label="Recargar"
      title={refreshing ? 'Recargando…' : 'Recargar'}
      aria-busy={refreshing}
      onClick={() => {
        void onRefresh()
      }}
    >
      <span className={cx(styles.icon, refreshing && styles.spinning)}>
        <Icon name="refresh" size={18} />
      </span>
    </button>
  )
}
