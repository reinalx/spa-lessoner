import { Skeleton } from '@/shared/ui'
import { HeaderButton } from './EntryDetailHeader'
import styles from './EntryDetail.module.css'

const BLOCKS = [['90%'], ['90%', '70%'], ['90%', '70%']]

export function EntryDetailSkeleton({
  desktop,
  onClose,
}: {
  desktop: boolean
  onClose: () => void
}) {
  return (
    <div aria-busy="true" className={styles.frame}>
      <span className="visually-hidden" role="status">
        Cargando la entrada…
      </span>
      <header className={styles.header} data-swipe-area="">
        <div className={styles.meta}>
          <Skeleton width="56px" height="28px" radius="8px" />
          <Skeleton width="80px" height="14px" radius="6px" />
        </div>
        <HeaderButton
          icon="close"
          label="Cerrar"
          shortcut={desktop ? 'Esc' : undefined}
          onClick={onClose}
        />
      </header>
      <div className={styles.body}>
        {BLOCKS.map((lines, index) => (
          <div key={index} className={styles.skeletonBlock}>
            <Skeleton width="90px" height="13px" radius="6px" />
            {lines.map((width) => (
              <Skeleton key={width} width={width} height="18px" radius="6px" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
