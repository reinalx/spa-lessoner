import { Link } from 'react-router'
import { HighlightedText, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry, EntryHighlight } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { tagHighlights } from '../model/entryHighlights'
import { entryKind } from '../model/entryKind'
import { useLeaving } from '../model/leavingEntries'
import { formatEntryTime } from '../model/entryTime'
import { entryDetailPath } from '../paths'
import { CorrectedPhrase } from './CorrectedPhrase'
import { OriginalText } from './OriginalText'
import { PendingDot } from './PendingDot'
import { EntryKindBadge } from './EntryKindBadge'
import { EntryOptions } from './EntryOptions'
import { useOpenEntryDetail } from './useOpenEntryDetail'
import text from './entryText.module.css'
import styles from './EntryLogCard.module.css'

interface EntryLogCardProps {
  entry: Entry
  renderClassField?: ClassFieldSlot
  highlight?: EntryHighlight
}

export function EntryLogCard({ entry, renderClassField, highlight }: EntryLogCardProps) {
  const kind = entryKind(entry)
  const { open, replace } = useOpenEntryDetail(entry.id)
  const leaving = useLeaving(entry.id)

  return (
    <div className={styles.item} data-leaving={leaving || undefined} inert={leaving}>
      <article className={styles.card} onClick={open}>
        <header className={styles.header}>
          <EntryKindBadge kind={kind} />
          <span className={styles.meta}>
            {entry.pending && <PendingDot />}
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
            <OriginalText entry={entry} highlight={highlight} />
          </p>
          <p className={cx(text.correct, styles.phrase)}>
            <CorrectedPhrase
              original={entry.originalText}
              corrected={entry.correctedText}
              ranges={highlight?.correctedText}
            />
          </p>
          {entry.explanation && (
            <p className={styles.explanation}>
              <HighlightedText text={entry.explanation} ranges={highlight?.explanation} />
            </p>
          )}
          <TagList tags={entry.tags} highlights={tagHighlights(highlight)} />
        </Link>
      </article>
    </div>
  )
}
