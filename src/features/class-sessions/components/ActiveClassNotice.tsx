import { useActiveClassSession } from '../hooks/useActiveClassSession'
import { ActiveClassSession } from './ActiveClassSession'

export function ActiveClassNotice({ detail }: { detail: string }) {
  const { data: session } = useActiveClassSession()

  return session ? <ActiveClassSession key={session.id} session={session} detail={detail} /> : null
}
