import { Skeleton } from '@/shared/ui'
import { useActiveClassSession } from '../hooks/useActiveClassSession'
import { ActiveClassSession } from './ActiveClassSession'
import { StartClassPrompt } from './StartClassPrompt'
import styles from './ClassSessionIndicator.module.css'

export function ClassSessionIndicator() {
  const { data: session, isPending } = useActiveClassSession()

  if (isPending) {
    return (
      <div className={styles.placeholder}>
        <Skeleton width="100%" height="100%" radius="14px" />
      </div>
    )
  }
  if (session) return <ActiveClassSession key={session.id} session={session} />
  return <StartClassPrompt />
}
