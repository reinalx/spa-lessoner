import { useId } from 'react'
import { Button, Sheet } from '@/shared/ui'
import { formatEntryCount } from '../model/formatEntryCount'
import type { TagOverview } from '../model/tag'
import styles from './DeleteTagConfirm.module.css'

interface DeleteTagConfirmProps {
  open: boolean
  tag: TagOverview
  deleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteTagConfirm({
  open,
  tag,
  deleting,
  onConfirm,
  onCancel,
}: DeleteTagConfirmProps) {
  const textId = useId()
  const cancel = () => {
    if (!deleting) onCancel()
  }

  return (
    <Sheet
      open={open}
      onClose={cancel}
      title={`¿Eliminar «${tag.name}»?`}
      showClose={false}
      alert={{ describedBy: textId }}
    >
      <p id={textId} className={styles.text}>
        {tag.entryCount === 0
          ? 'No está en ninguna entrada. Dejará de aparecer en tus etiquetas.'
          : `Está en ${formatEntryCount(tag.entryCount)}. Seguirá apareciendo en ellas, pero ya no podrás asignarla ni filtrar por ella.`}
      </p>
      <div className={styles.actions}>
        <Button variant="danger" size="large" loading={deleting} onClick={onConfirm}>
          Eliminar etiqueta
        </Button>
        <Button variant="secondary" size="large" disabled={deleting} onClick={cancel}>
          Cancelar
        </Button>
      </div>
    </Sheet>
  )
}
