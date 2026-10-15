import type { ReactNode } from 'react'
import { Alert, Button } from '@/shared/ui'
import { BackButton } from './BackButton'
import styles from './ClassScreen.module.css'

export function ClassScreen({ children }: { children: ReactNode }) {
  return <div className={styles.page}>{children}</div>
}

interface ClassLoadFailureProps {
  title: string
  message: string
  onRetry: () => void
}

export function ClassLoadFailure({ title, message, onRetry }: ClassLoadFailureProps) {
  return (
    <ClassScreen>
      <div className={styles.failureHeader}>
        <BackButton />
        <h1 className={styles.failureTitle}>{title}</h1>
      </div>
      <Alert icon="offline">{message}</Alert>
      <Button className={styles.retry} onClick={onRetry}>
        Reintentar
      </Button>
    </ClassScreen>
  )
}
