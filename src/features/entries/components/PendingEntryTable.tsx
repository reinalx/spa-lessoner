import { Badge, Button, cx, Skeleton } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { entryKind } from '../model/entryKind'
import { formatEntryDateTime } from '../model/entryTime'
import { missingColumn } from '../model/pendingTexts'
import { EntryKindBadge } from './EntryKindBadge'
import text from './entryText.module.css'
import styles from './PendingEntryTable.module.css'

interface PendingEntryTableProps {
  entries: readonly Entry[]
  skeletonRows?: number
  onComplete?: (entry: Entry) => void
}

export function PendingEntryTable({
  entries,
  skeletonRows = 0,
  onComplete,
}: PendingEntryTableProps) {
  return (
    <div className={styles.scroll} role="region" aria-label="Entradas pendientes" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Tipo</th>
            <th scope="col">Lo que dije</th>
            <th scope="col">Cómo se dice</th>
            <th scope="col">Le falta</th>
            <th scope="col">
              <span className="visually-hidden">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <PendingEntryRow
              key={entry.id}
              entry={entry}
              onComplete={() => {
                onComplete?.(entry)
              }}
            />
          ))}
          {Array.from({ length: skeletonRows }, (_, index) => (
            <PendingRowSkeleton key={index} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PendingEntryRow({ entry, onComplete }: { entry: Entry; onComplete: () => void }) {
  const kind = entryKind(entry)

  return (
    <tr>
      <td className={styles.date}>
        <time dateTime={entry.occurredAt}>{formatEntryDateTime(entry.occurredAt)}</time>
      </td>
      <td>
        <EntryKindBadge kind={kind} />
      </td>
      <td className={cx(text.said, styles.phrase, text[kind])}>
        {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
      </td>
      <td className={cx(text.correct, styles.phrase)}>{entry.correctedText}</td>
      <td className={styles.missing}>
        <Badge tone="pending">{missingColumn(entry)}</Badge>
      </td>
      <td className={styles.actions}>
        <Button variant="secondary" className={styles.complete} onClick={onComplete}>
          Completar
        </Button>
      </td>
    </tr>
  )
}

function PendingRowSkeleton() {
  return (
    <tr aria-hidden="true">
      <td>
        <Skeleton width="110px" height="14px" radius="6px" />
      </td>
      <td>
        <Skeleton width="56px" height="22px" radius="6px" />
      </td>
      <td>
        <Skeleton width="90%" height="16px" radius="6px" />
      </td>
      <td>
        <Skeleton width="75%" height="16px" radius="6px" />
      </td>
      <td>
        <Skeleton width="104px" height="22px" radius="999px" />
      </td>
      <td>
        <Skeleton width="104px" height="40px" radius="10px" />
      </td>
    </tr>
  )
}
