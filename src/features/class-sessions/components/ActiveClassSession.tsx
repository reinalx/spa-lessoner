import { useState } from 'react'
import { useNow } from '../hooks/useNow'
import type { ClassSession } from '../model/classSession'
import { isAskingIfStillInClass, readStillInClass, saveStillInClass } from '../model/stillInClass'
import { ActiveClassBanner } from './ActiveClassBanner'
import { ForgottenClassBanner } from './ForgottenClassBanner'

const REFRESH_INTERVAL = 30_000

interface ActiveClassSessionProps {
  session: ClassSession
  detail?: string
}

export function ActiveClassSession({ session, detail }: ActiveClassSessionProps) {
  const now = useNow(REFRESH_INTERVAL)
  const [confirmedAt, setConfirmedAt] = useState(() => readStillInClass(session.id))

  if (isAskingIfStillInClass(session.startedAt, confirmedAt, now)) {
    return (
      <ForgottenClassBanner
        session={session}
        now={now}
        onStillInClass={() => {
          const confirmation = Date.now()
          saveStillInClass(session.id, confirmation)
          setConfirmedAt(confirmation)
        }}
      />
    )
  }
  return <ActiveClassBanner session={session} now={now} detail={detail} />
}
