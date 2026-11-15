import type { ReactNode } from 'react'
import { useNow } from '../hooks/useNow'
import type { ClassSession } from '../model/classSession'
import { describeStartedLine, formatElapsed } from '../model/time'
import { ClassHeader, ClassHeaderLive } from './ClassHeader'

const REFRESH_INTERVAL = 30_000

interface ActiveClassHeaderProps {
  session: ClassSession
  counters: ReactNode
  actions?: ReactNode
  accountMenu?: (close: () => void) => ReactNode
}

export function ActiveClassHeader({ session, ...props }: ActiveClassHeaderProps) {
  const now = useNow(REFRESH_INTERVAL)

  return (
    <ClassHeader
      session={session}
      details={
        <>
          <ClassHeaderLive>{`En curso · ${formatElapsed(session.startedAt, now)}`}</ClassHeaderLive>
          <span>{describeStartedLine(session.startedAt, now)}</span>
        </>
      }
      {...props}
    />
  )
}
