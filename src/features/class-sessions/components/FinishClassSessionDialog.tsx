import { Button, Dialog } from '@/shared/ui'
import { useClassSessionEntries } from '../hooks/useClassSessionEntries'
import { useFinishClassSession } from '../hooks/useFinishClassSession'
import { useNow } from '../hooks/useNow'
import type { ClassSession } from '../model/classSession'
import { finishFailure } from '../model/finishFailure'
import { finishPrompt } from '../model/finishPrompt'
import { isAskingIfStillInClass, readStillInClass } from '../model/stillInClass'
import { FailureNotice } from './FailureNotice'

const REFRESH_INTERVAL = 30_000

const FAILURE_MESSAGES = {
  offline: 'Sin conexión. La clase sigue en curso; vuelve a intentarlo.',
  unexpected: 'No se ha podido finalizar la clase. La clase sigue en curso; vuelve a intentarlo.',
}

interface FinishClassSessionDialogProps {
  open?: boolean
  session: ClassSession
  onClose: () => void
}

export function FinishClassSessionDialog({
  open = true,
  session,
  onClose,
}: FinishClassSessionDialogProps) {
  const now = useNow(REFRESH_INTERVAL)
  const entries = useClassSessionEntries(session.id)
  const finishing = useFinishClassSession()
  const failed = finishing.isError
  const description = finishPrompt({
    startedAt: session.startedAt,
    entries: entries.data?.entries,
    now,
    forgotten: isAskingIfStillInClass(session.startedAt, readStillInClass(session.id), now),
  })

  const keepGoing = () => {
    if (!finishing.isPending) onClose()
  }

  return (
    <Dialog
      open={open}
      onCancel={keepGoing}
      title="¿Finalizar la clase?"
      description={description}
      notice={
        failed && (
          <FailureNotice
            failure={finishFailure(finishing.error) === 'offline' ? 'offline' : 'unexpected'}
            messages={FAILURE_MESSAGES}
          />
        )
      }
    >
      <Button
        loading={finishing.isPending}
        onClick={() => {
          finishing.mutate(session.id)
        }}
      >
        {finishing.isPending ? 'Finalizando…' : failed ? 'Reintentar' : 'Finalizar'}
      </Button>
      <Button variant="secondary" disabled={finishing.isPending} onClick={keepGoing}>
        Seguir en clase
      </Button>
    </Dialog>
  )
}
