import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button, Sheet, useToast } from '@/shared/ui'
import type { StartClassSessionRequest } from '../api/classSessionsApi'
import { useAdoptActiveClassSession } from '../hooks/useActiveClassSession'
import { useStartClassSession } from '../hooks/useStartClassSession'
import { defaultTitle, type ClassSession } from '../model/classSession'
import { toFields } from '../model/fields'
import { sessionFailure } from '../model/sessionFailure'
import { ACTIVE_CLASS_SESSION_PATH } from '../paths'
import { AlreadyActiveDialog } from './AlreadyActiveDialog'
import { ClassSessionFields } from './ClassSessionFields'
import { FailureNotice, type FormFailure } from './FailureNotice'
import styles from './ClassSessionForm.module.css'

const FAILURE_MESSAGES = {
  offline: 'Sin conexión. La clase no ha empezado, pero lo que has escrito sigue aquí.',
  unexpected:
    'No se ha podido empezar la clase. Lo que has escrito sigue aquí; vuelve a intentarlo.',
} satisfies Record<FormFailure, string>

interface StartClassSheetProps {
  open: boolean
  onClose: () => void
}

export function StartClassSheet({ open, onClose }: StartClassSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Empezar clase">
      {open && <StartClassForm onClose={onClose} />}
    </Sheet>
  )
}

function StartClassForm({ onClose }: { onClose: () => void }) {
  const start = useStartClassSession()
  const adopt = useAdoptActiveClassSession()
  const toast = useToast()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [lastAttempt, setLastAttempt] = useState<StartClassSessionRequest | null>(null)
  const [failure, setFailure] = useState<FormFailure | null>(null)
  const [activeSession, setActiveSession] = useState<ClassSession | null>(null)

  const send = async (request: StartClassSessionRequest) => {
    setLastAttempt(request)
    setFailure(null)
    try {
      await start.mutateAsync(request)
      toast.show({ message: 'Clase empezada. Lo que apuntes irá a ella.', tone: 'success' })
      onClose()
      void navigate(ACTIVE_CLASS_SESSION_PATH)
    } catch (error) {
      const result = sessionFailure(error)
      if (result.kind === 'alreadyActive') {
        setActiveSession(result.activeSession)
      } else {
        setActiveSession(null)
        setFailure(result.kind)
      }
    }
  }

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (start.isPending) return
    void send(
      failure && lastAttempt ? lastAttempt : { ...toFields(title, note), finishActive: false },
    )
  }

  const returnToActive = () => {
    if (activeSession) adopt(activeSession)
    onClose()
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <p className={styles.intro}>
        Si aún no sabes de qué va, empieza sin título: podrás ponérselo después.
      </p>
      <ClassSessionFields
        title={title}
        note={note}
        titleExample={defaultTitle(new Date())}
        onTitleChange={setTitle}
        onNoteChange={setNote}
      />
      {failure && <FailureNotice failure={failure} messages={FAILURE_MESSAGES} />}
      <div className={styles.actions}>
        <Button type="submit" size="large" fullWidth loading={start.isPending && !activeSession}>
          {failure
            ? 'Reintentar'
            : start.isPending && !activeSession
              ? 'Empezando…'
              : 'Empezar clase'}
        </Button>
        <Button variant="secondary" size="large" className={styles.cancel} onClick={onClose}>
          Cancelar
        </Button>
      </div>
      <AlreadyActiveDialog
        activeSession={activeSession}
        finishing={start.isPending}
        onReturn={returnToActive}
        onFinishAndStart={() => {
          void send({ ...toFields(title, note), finishActive: true })
        }}
      />
    </form>
  )
}
