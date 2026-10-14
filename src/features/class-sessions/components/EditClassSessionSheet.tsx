import { useState, type SubmitEvent } from 'react'
import { Button, Sheet, useToast } from '@/shared/ui'
import { useUpdateClassSession } from '../hooks/useUpdateClassSession'
import { defaultTitle, type ClassSession } from '../model/classSession'
import { toFields } from '../model/fields'
import { sessionFailure } from '../model/sessionFailure'
import { ClassSessionFields } from './ClassSessionFields'
import { FailureNotice, type FormFailure } from './FailureNotice'
import styles from './ClassSessionForm.module.css'

const FAILURE_MESSAGES = {
  offline: 'Sin conexión. No se han guardado los cambios, pero lo que has escrito sigue aquí.',
  unexpected:
    'No se han podido guardar los cambios. Lo que has escrito sigue aquí; vuelve a intentarlo.',
} satisfies Record<FormFailure, string>

interface EditClassSessionSheetProps {
  session: ClassSession
  open: boolean
  onClose: () => void
}

export function EditClassSessionSheet({ session, open, onClose }: EditClassSessionSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Título y nota">
      {open && <EditClassSessionForm session={session} onClose={onClose} />}
    </Sheet>
  )
}

function EditClassSessionForm({
  session,
  onClose,
}: {
  session: ClassSession
  onClose: () => void
}) {
  const update = useUpdateClassSession(session.id)
  const toast = useToast()
  const [title, setTitle] = useState(session.title ?? '')
  const [note, setNote] = useState(session.note ?? '')
  const [failure, setFailure] = useState<FormFailure | null>(null)
  const example = defaultTitle(new Date(session.startedAt))

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (update.isPending) return
    setFailure(null)
    try {
      await update.mutateAsync(toFields(title, note))
      toast.show({ message: 'Título y nota guardados', tone: 'success' })
      onClose()
    } catch (error) {
      const result = sessionFailure(error)
      setFailure(result.kind === 'offline' ? 'offline' : 'unexpected')
    }
  }

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <p className={styles.intro}>Si dejas el título vacío, la clase se llamará «{example}».</p>
      <ClassSessionFields
        title={title}
        note={note}
        titleExample={example}
        onTitleChange={setTitle}
        onNoteChange={setNote}
      />
      {failure && <FailureNotice failure={failure} messages={FAILURE_MESSAGES} />}
      <div className={styles.actions}>
        <Button type="submit" size="large" fullWidth loading={update.isPending}>
          {failure ? 'Reintentar' : update.isPending ? 'Guardando…' : 'Guardar'}
        </Button>
        <Button variant="secondary" size="large" className={styles.cancel} onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
