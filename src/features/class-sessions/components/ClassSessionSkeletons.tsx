import { Skeleton } from '@/shared/ui'
import { ClassSessionsTableFrame } from './ClassSessionsTable'
import styles from './ClassSessionSkeletons.module.css'

interface ClassSessionSkeletonsProps {
  count: number
  variant?: 'cards' | 'table'
}

export function ClassSessionSkeletons({ count, variant = 'cards' }: ClassSessionSkeletonsProps) {
  const rows = Array.from({ length: count }, (_, index) => index)

  if (variant === 'table') {
    return (
      <div aria-hidden="true">
        <ClassSessionsTableFrame>
          <tbody>
            {rows.map((index) => (
              <tr key={index}>
                <td>
                  <Skeleton width="128px" height="14px" radius="6px" />
                </td>
                <td>
                  <Skeleton width="60%" height="16px" radius="6px" />
                </td>
                <td>
                  <Skeleton width="64px" height="14px" radius="6px" />
                </td>
                <td>
                  <Skeleton width="24px" height="14px" radius="6px" />
                </td>
                <td>
                  <Skeleton width="24px" height="14px" radius="6px" />
                </td>
                <td>
                  <Skeleton width="72px" height="22px" radius="6px" />
                </td>
              </tr>
            ))}
          </tbody>
        </ClassSessionsTableFrame>
      </div>
    )
  }

  return (
    <div className={styles.cards} aria-hidden="true">
      {rows.map((index) => (
        <div key={index} className={styles.card}>
          <Skeleton width="60%" height="20px" radius="6px" />
          <Skeleton width="45%" height="14px" radius="6px" />
          <Skeleton width="30%" height="24px" radius="6px" />
        </div>
      ))}
    </div>
  )
}
