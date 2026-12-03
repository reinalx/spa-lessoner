import type { ReactNode } from 'react'
import { SplashScreen, useSplashVisible } from '@/shared/ui'
import { useSession } from '../hooks/useSession'
import type { Session } from '../model/session'

export function SessionBoundary({ children }: { children: (session: Session) => ReactNode }) {
  const session = useSession()
  const splashVisible = useSplashVisible(!session.data)

  if (session.data) return splashVisible ? <SplashScreen /> : children(session.data)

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

  return splashVisible ? <SplashScreen /> : null
}
