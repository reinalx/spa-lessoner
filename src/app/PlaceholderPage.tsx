import { EmptyState, type IconName } from '@/shared/ui'
import styles from './PlaceholderPage.module.css'

/** Stands in for a section until its feature arrives. */
export function PlaceholderPage({ title, icon }: { title: string; icon: IconName }) {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <EmptyState
        icon={icon}
        title="Muy pronto"
        description="Esta sección llega con las próximas historias del MVP."
      />
    </div>
  )
}
