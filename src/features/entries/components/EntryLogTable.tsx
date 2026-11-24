import { Link } from 'react-router'
import { Badge, ClampedText, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import { useDeleteEntry } from '../hooks/useDeleteEntry'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { tableDate } from '../model/entryDates'
import { isDeleteShortcut } from '../model/deleteShortcut'
import { entryKind } from '../model/entryKind'
import { entryDetailPath } from '../paths'
import { CorrectedPhrase } from './CorrectedPhrase'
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
  renderClassField?: ClassFieldSlot
}

export function EntryLogTable({
  entries,
  now,
  skeletonRows = 0,
  selectedId,
  renderClassField,
}: EntryLogTableProps) {
  return (
    <div className={styles.scroll} role="region" aria-label="Entradas" tabIndex={0}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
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
          {entries.map((entry) => (
            <EntryLogRow
              key={entry.id}
              entry={entry}
              now={now}
              selected={entry.id === selectedId}
              renderClassField={renderClassField}
            />
          ))}
          {Array.from({ length: skeletonRows }, (_, index) => (
            <EntryLogRowSkeleton key={index} />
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
  renderClassField?: ClassFieldSlot
}

function EntryLogRow({ entry, now, selected, renderClassField }: EntryLogRowProps) {
  const kind = entryKind(entry)
  const { open, replace } = useOpenEntryDetail(entry.id)
  const deleteEntry = useDeleteEntry()

  return (
    <tr
      className={cx(styles.row, selected && styles.selected)}
      onClick={open}
      onKeyDown={(event) => {
        if (!isDeleteShortcut(event)) return
        event.preventDefault()
        deleteEntry(entry)
      }}
    >
      <td className={styles.date}>
        <time dateTime={entry.occurredAt}>{tableDate(entry.occurredAt, now)}</time>
        {entry.pending && <Badge tone="pending">Pendiente</Badge>}
      </td>
      <td>
        <EntryKindBadge kind={kind} />
      </td>
      <td className={cx(text.said, styles.phrase, text[kind])}>
        <ClampedText lines={3} tooltip={entry.originalText}>
          {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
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
            <CorrectedPhrase original={entry.originalText} corrected={entry.correctedText} />
          </ClampedText>
        </Link>
        {entry.explanation && (
          <ClampedText lines={3} tooltip={entry.explanation} className={styles.explanation}>
            {entry.explanation}
          </ClampedText>
        )}
      </td>
      <td className={styles.tags}>
        <TagList tags={entry.tags} />
      </td>
      <td className={styles.actions}>
        <EntryOptions entry={entry} renderClassField={renderClassField} />
      </td>
    </tr>
  )
}
