import type { ReactNode } from 'react'
import { SplashScreen, useSplashAnimationPending } from '@/shared/ui'
import { useSession } from '../hooks/useSession'
import type { Session } from '../model/session'

export function SessionBoundary({ children }: { children: (session: Session) => ReactNode }) {
  const session = useSession()
  const animationPending = useSplashAnimationPending(!session.data)

  if (session.data) return animationPending ? <SplashScreen /> : children(session.data)

  if (session.isError) {
    return (
      <SplashScreen
        message="No se ha podido comprobar tu sesión."
        action={{
          label: 'Reintentar',
          onClick: () => {
            void session.refetch()
          },
        }}
      />
    )
  }

  if (session.fetchStatus === 'paused') {
    return <SplashScreen message="No hay conexión. Comprueba tu red y vuelve a intentarlo." />
  }

  return <SplashScreen />
}
