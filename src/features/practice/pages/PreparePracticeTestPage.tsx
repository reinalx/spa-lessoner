import { Navigate, useNavigate } from 'react-router'
import { Icon } from '@/shared/ui'
import { PrepareFailure } from '../components/PrepareFailure'
import { PreparingPractice } from '../components/PreparingPractice'
import { useStartPracticeTest } from '../hooks/practiceTestHooks'
import { PRACTICE_PATH, practiceTestPath } from '../paths'
import styles from './PracticeTestPage.module.css'

export function PreparePracticeTestPage() {
  const navigate = useNavigate()
  const { data, isError, isFetching, refetch } = useStartPracticeTest()
  const leave = () => void navigate(PRACTICE_PATH)

  if (data) return <Navigate to={practiceTestPath(data.id)} replace />

  return (
    <div className={styles.screen}>
      <header className={styles.topBar}>
        <button type="button" className={styles.leave} aria-label="Volver a Tests" onClick={leave}>
          <Icon name="close" strokeWidth={2.5} />
        </button>
      </header>
      {isError && !isFetching ? (
        <PrepareFailure onRetry={() => void refetch()} onLeave={leave} />
      ) : (
        <PreparingPractice />
      )}
    </div>
  )
}
