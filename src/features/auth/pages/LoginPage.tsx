import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate } from 'react-router'
import { BrandMark, cx, motion } from '@/shared/ui'
import { LoginForm } from '../components/LoginForm'
import { MistakeExample } from '../components/MistakeExample'
import { SessionBoundary } from '../components/SessionBoundary'
import { sessionQueryKey } from '../model/session'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const queryClient = useQueryClient()

  useEffect(() => {
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== sessionQueryKey[0] })
  }, [queryClient])

  return (
    <SessionBoundary>
      {(session) =>
        session.status === 'authenticated' ? (
          <Navigate to="/" replace />
        ) : (
          <div className={cx(styles.page, motion.fadeIn)}>
            <header className={styles.intro}>
              <BrandMark size={34} />
              <MistakeExample />
              <p className={styles.tagline}>Aprende inglés a partir de tus errores.</p>
            </header>
            <main className={styles.main}>
              <LoginForm endedBy={session.endedBy} />
              <p className={styles.note}>
                Tu sesión se mantiene en este dispositivo hasta que la cierres o pasen 30 días sin
                usarla.
              </p>
            </main>
          </div>
        )
      }
    </SessionBoundary>
  )
}
