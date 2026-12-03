import { useEffect, useState, type ReactNode } from 'react'
import { Sheet } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { pendingQueue } from '../model/pendingQueue'
import { PendingEntryStep } from './PendingEntryStep'
import styles from './CompletePendingSheet.module.css'

interface CompletePendingSheetProps {
  open?: boolean
  entries: readonly Entry[]
  onSaved: (entry: Entry) => void
  onClose: () => void
  closeLabel: string
  stamp?: (entry: Entry) => ReactNode
  variant?: 'pending'
}

export function CompletePendingSheet({
  open = true,
  entries,
  onSaved,
  onClose,
  closeLabel,
  stamp,
  variant,
}: CompletePendingSheetProps) {
  const [queue] = useState(() => pendingQueue(entries))
  const [index, setIndex] = useState(0)
  const [saving, setSaving] = useState(false)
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
      open={open}
      onClose={close}
      title="Completar pendientes"
      size="full"
      closeLabel={closeLabel}
      compact={variant === 'pending'}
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
            stamp={stamp?.(current)}
            last={index === queue.length - 1}
            onSaved={onSaved}
            onSavingChange={setSaving}
            onNext={index === queue.length - 1 ? onClose : next}
          />
        </>
      )}
    </Sheet>
  )
}
