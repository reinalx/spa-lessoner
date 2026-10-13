import { EmptyState, type IconName } from '@/shared/ui'
import styles from './PlaceholderPage.module.css'

export function PlaceholderPage({ icon }: { icon: IconName }) {
  return (
    <div className={styles.page}>
      <EmptyState
        icon={icon}
        title="Muy pronto"
        description="Esta sección llega con las próximas historias del MVP."
      />
    </div>
  )
}
