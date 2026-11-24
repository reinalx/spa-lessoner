import { Link } from 'react-router'
import { Badge, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { entryKind } from '../model/entryKind'
import { formatEntryTime } from '../model/entryTime'
import { entryDetailPath } from '../paths'
import { CorrectedPhrase } from './CorrectedPhrase'
import { EntryKindBadge } from './EntryKindBadge'
import { EntryOptions } from './EntryOptions'
import { useOpenEntryDetail } from './useOpenEntryDetail'
import text from './entryText.module.css'
import styles from './EntryLogCard.module.css'

interface EntryLogCardProps {
  entry: Entry
  renderClassField?: ClassFieldSlot
}

export function EntryLogCard({ entry, renderClassField }: EntryLogCardProps) {
  const kind = entryKind(entry)
  const { open, replace } = useOpenEntryDetail(entry.id)

  return (
    <article className={styles.card} onClick={open}>
      <header className={styles.header}>
        <EntryKindBadge kind={kind} />
        <span className={styles.meta}>
          {entry.pending && <Badge tone="pending">Pendiente</Badge>}
          <time dateTime={entry.occurredAt}>{formatEntryTime(entry.occurredAt)}</time>
          <span className={styles.options}>
            <EntryOptions entry={entry} renderClassField={renderClassField} />
          </span>
        </span>
      </header>
      <Link
        to={entryDetailPath(entry.id)}
        replace={replace}
        className={styles.body}
        aria-label={`Ver el detalle: ${entry.correctedText}`}
      >
        <p className={cx(text.said, styles.phrase, text[kind])}>
          {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
        </p>
        <p className={cx(text.correct, styles.phrase)}>
          <CorrectedPhrase original={entry.originalText} corrected={entry.correctedText} />
        </p>
        {entry.explanation && <p className={styles.explanation}>{entry.explanation}</p>}
        <TagList tags={entry.tags} />
      </Link>
    </article>
  )
}
