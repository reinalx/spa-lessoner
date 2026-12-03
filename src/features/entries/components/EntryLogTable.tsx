import { Link } from 'react-router'
import { Badge, ClampedText, HighlightedText, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry, EntryHighlight } from '../api/entriesApi'
import { useDeleteEntry } from '../hooks/useDeleteEntry'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { tableDate } from '../model/entryDates'
import { isDeleteShortcut } from '../model/deleteShortcut'
import { tagHighlights } from '../model/entryHighlights'
import { entryKind } from '../model/entryKind'
import { useLeaving } from '../model/leavingEntries'
import { entryDetailPath } from '../paths'
import { CorrectedPhrase } from './CorrectedPhrase'
import { OriginalText } from './OriginalText'
import { EntryKindBadge } from './EntryKindBadge'
import { EntryLogRowSkeleton } from './EntryLogSkeletons'
import { EntryOptions } from './EntryOptions'
import { useOpenEntryDetail } from './useOpenEntryDetail'
import text from './entryText.module.css'
import styles from './EntryLogTable.module.css'

interface EntryLogTableProps {
  entries: readonly Entry[]
  now: Date
  skeletonRows?: number
  selectedId?: string
  compact?: boolean
  renderClassField?: ClassFieldSlot
  highlights?: ReadonlyMap<string, EntryHighlight>
}

export function EntryLogTable({
  entries,
  now,
  skeletonRows = 0,
  selectedId,
  compact = false,
  renderClassField,
  highlights,
}: EntryLogTableProps) {
  return (
    <div className={styles.scroll} role="region" aria-label="Entradas" tabIndex={0}>
      <table className={cx(styles.table, compact && styles.compact)}>
        <colgroup>
          <col className={styles.dateColumn} />
          {!compact && <col className={styles.typeColumn} />}
          <col />
          <col />
          {!compact && (
            <>
              <col className={styles.tagsColumn} />
              <col className={styles.actionsColumn} />
            </>
          )}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            {!compact && <th scope="col">Tipo</th>}
            <th scope="col">Lo que dije</th>
            <th scope="col">Cómo se dice</th>
            {!compact && (
              <>
                <th scope="col">Etiquetas</th>
                <th scope="col">
                  <span className="visually-hidden">Acciones</span>
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <EntryLogRow
              key={entry.id}
              entry={entry}
              now={now}
              selected={entry.id === selectedId}
              compact={compact}
              renderClassField={renderClassField}
              highlight={highlights?.get(entry.id)}
            />
          ))}
          {Array.from({ length: skeletonRows }, (_, index) => (
            <EntryLogRowSkeleton key={index} compact={compact} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface EntryLogRowProps {
  entry: Entry
  now: Date
  selected: boolean
  compact: boolean
  renderClassField?: ClassFieldSlot
  highlight?: EntryHighlight
}

function EntryLogRow({
  entry,
  now,
  selected,
  compact,
  renderClassField,
  highlight,
}: EntryLogRowProps) {
  const kind = entryKind(entry)
  const { open, replace } = useOpenEntryDetail(entry.id)
  const deleteEntry = useDeleteEntry()
  const leaving = useLeaving(entry.id)

  return (
    <tr
      className={cx(styles.row, selected && styles.selected)}
      data-leaving={leaving || undefined}
      inert={leaving}
      onClick={open}
      onKeyDown={(event) => {
        if (!isDeleteShortcut(event)) return
        event.preventDefault()
        deleteEntry(entry)
      }}
    >
      <td className={styles.date}>
        <time dateTime={entry.occurredAt}>{tableDate(entry.occurredAt, now)}</time>
        {compact && <EntryKindBadge kind={kind} />}
        {entry.pending && <Badge tone="pending">Pendiente</Badge>}
      </td>
      {!compact && (
        <td>
          <EntryKindBadge kind={kind} />
        </td>
      )}
      <td className={cx(text.said, styles.phrase, text[kind])}>
        <ClampedText lines={3} tooltip={entry.originalText}>
          <OriginalText entry={entry} highlight={highlight} />
        </ClampedText>
      </td>
      <td className={cx(text.correct, styles.phrase)}>
        <Link
          to={entryDetailPath(entry.id)}
          replace={replace}
          className={styles.link}
          aria-label={`Ver el detalle: ${entry.correctedText}`}
        >
          <ClampedText lines={3} tooltip={entry.correctedText} focusable={false}>
            <CorrectedPhrase
              original={entry.originalText}
              corrected={entry.correctedText}
              ranges={highlight?.correctedText}
            />
          </ClampedText>
        </Link>
        {entry.explanation && (
          <ClampedText lines={3} tooltip={entry.explanation} className={styles.explanation}>
            <HighlightedText text={entry.explanation} ranges={highlight?.explanation} />
          </ClampedText>
        )}
      </td>
      {!compact && (
        <>
          <td className={styles.tags}>
            <TagList tags={entry.tags} highlights={tagHighlights(highlight)} />
          </td>
          <td className={styles.actions}>
            <EntryOptions entry={entry} renderClassField={renderClassField} />
          </td>
        </>
      )}
    </tr>
  )
}
