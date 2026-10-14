import { Badge, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import { entryKind } from '../model/entryKind'
import { formatEntryTime } from '../model/entryTime'
import { CorrectedPhrase } from './CorrectedPhrase'
import { EditEntryButton } from './EditEntryButton'
import { EntryKindBadge } from './EntryKindBadge'
import styles from './EntryTable.module.css'

interface EntryTableProps {
  entries: readonly Entry[]
  highlightedIds?: ReadonlySet<string>
}

export function EntryTable({ entries, highlightedIds }: EntryTableProps) {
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
            return (
              <tr
                key={entry.id}
                className={cx(highlightedIds?.has(entry.id) && styles.highlighted)}
              >
                <td className={styles.time}>
                  <time dateTime={entry.occurredAt}>{formatEntryTime(entry.occurredAt)}</time>
                </td>
                <td>
                  <EntryKindBadge kind={kind} />
                </td>
                <td className={cx(styles.phrase, styles[kind])}>
                  <del>{entry.originalText}</del>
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
                        <EditEntryButton entry={entry} variant="complete" />
                      </span>
                    )}
                  </div>
                </td>
                <td className={styles.actions}>
                  <EditEntryButton entry={entry} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
