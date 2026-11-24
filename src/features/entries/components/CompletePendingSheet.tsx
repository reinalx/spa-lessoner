import { useEffect, useState } from 'react'
import type { Entry } from '@/features/entries'
import { Sheet } from '@/shared/ui'
import { useRecordEditedEntry } from '../hooks/useRecordEditedEntry'
import { pendingQueue } from '../model/pendingQueue'
import { PendingEntryStep } from './PendingEntryStep'
import styles from './CompletePendingSheet.module.css'

interface CompletePendingSheetProps {
  classSessionId: string
  entries: readonly Entry[]
  onClose: () => void
}

export function CompletePendingSheet({
  classSessionId,
  entries,
  onClose,
}: CompletePendingSheetProps) {
  const [queue] = useState(() => pendingQueue(entries))
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const recordEdited = useRecordEditedEntry(classSessionId)
  const current = queue[index]

  useEffect(() => {
    if (!current) onClose()
  }, [current, onClose])

  const next = () => {
    setIndex((position) => position + 1)
  }

  const close = () => {
    if (!saving) onClose()
  }

  return (
    <Sheet
      open
      onClose={close}
      title="Completar pendientes"
      size="full"
      closeLabel="Cerrar y volver al resumen"
    >
      {current && (
        <>
          <div className={styles.progress}>
            <p
              className={styles.position}
            >{`${(index + 1).toString()} de ${queue.length.toString()}`}</p>
            <div
              role="progressbar"
              aria-label="Pendientes recorridas"
              aria-valuemin={0}
              aria-valuemax={queue.length}
              aria-valuenow={index}
              className={styles.track}
            >
              <div
                className={styles.fill}
                style={{ width: `${((index / queue.length) * 100).toString()}%` }}
              />
            </div>
          </div>
          <PendingEntryStep
            key={current.id}
            entry={current}
            last={index === queue.length - 1}
            onSaved={recordEdited}
            onSavingChange={setSaving}
            onNext={index === queue.length - 1 ? onClose : next}
          />
        </>
      )}
    </Sheet>
  )
}
