import { Badge, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { entryKind } from '../model/entryKind'
import { formatEntryDateTime, formatEntryTime } from '../model/entryTime'
import { CorrectedPhrase } from './CorrectedPhrase'
import { EditEntryButton } from './EditEntryButton'
import { EntryKindBadge } from './EntryKindBadge'
import styles from './EntryTable.module.css'

interface EntryTableProps {
  entries: readonly Entry[]
  highlightedIds?: ReadonlySet<string>
  isLoggedLate?: (entry: Entry) => boolean
  renderClassField?: ClassFieldSlot
  onMoved?: (saved: Entry, movedFrom: string | null) => void
}

export function EntryTable({
  entries,
  highlightedIds,
  isLoggedLate,
  renderClassField,
  onMoved,
}: EntryTableProps) {
  const editing = { renderClassField, onMoved }
  return (
    <div className={styles.scroll} role="region" aria-label="Entradas" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Tipo</th>
            <th scope="col">Lo que dije</th>
            <th scope="col">Cómo se dice</th>
            <th scope="col">Etiquetas</th>
            <th scope="col">
              <span className="visually-hidden">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const kind = entryKind(entry)
            const loggedLate = isLoggedLate?.(entry) ?? false
            return (
              <tr
                key={entry.id}
                className={cx(highlightedIds?.has(entry.id) && styles.highlighted)}
              >
                <td className={styles.time}>
                  <div className={styles.stamp}>
                    {loggedLate && <Badge tone="neutral">Apuntada después</Badge>}
                    <time dateTime={entry.occurredAt}>
                      {loggedLate
                        ? formatEntryDateTime(entry.occurredAt)
                        : formatEntryTime(entry.occurredAt)}
                    </time>
                  </div>
                </td>
                <td>
                  <EntryKindBadge kind={kind} />
                </td>
                <td className={cx(styles.phrase, styles[kind])}>
                  {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
                </td>
                <td className={styles.phrase}>
                  <CorrectedPhrase original={entry.originalText} corrected={entry.correctedText} />
                </td>
                <td>
                  <div className={styles.tags}>
                    <TagList tags={entry.tags} />
                    {entry.pending && (
                      <span className={styles.pending}>
                        <Badge tone="pending">Pendiente</Badge>
                        <EditEntryButton entry={entry} variant="complete" {...editing} />
                      </span>
                    )}
                  </div>
                </td>
                <td className={styles.actions}>
                  <EditEntryButton entry={entry} {...editing} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
