import { Button, Dialog } from '@/shared/ui'
import { displayTitle, type ClassSession } from '../model/classSession'
import { describeStart } from '../model/time'

interface AlreadyActiveDialogProps {
  activeSession: ClassSession | null
  finishing: boolean
  onReturn: () => void
  onFinishAndStart: () => void
}

function describe(session: ClassSession): string {
  return `«${displayTitle(session)}» empezó ${describeStart(session.startedAt, Date.now())} y sigue abierta. Solo puede haber una clase en curso a la vez.`
}

export function AlreadyActiveDialog({
  activeSession,
  finishing,
  onReturn,
  onFinishAndStart,
}: AlreadyActiveDialogProps) {
  return (
    <Dialog
      open={activeSession !== null}
      onCancel={onReturn}
      title="Ya tienes una clase en curso"
      description={activeSession ? describe(activeSession) : ''}
    >
      <Button onClick={onReturn} disabled={finishing}>
        Volver a la clase
      </Button>
      <Button variant="secondary" loading={finishing} onClick={onFinishAndStart}>
        {finishing ? 'Empezando…' : 'Finalizarla y empezar otra'}
      </Button>
    </Dialog>
  )
}
