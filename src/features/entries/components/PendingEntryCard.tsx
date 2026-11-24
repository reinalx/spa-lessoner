import { Badge, Button, cx } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { entryKind } from '../model/entryKind'
import { formatEntryDateTime } from '../model/entryTime'
import { missingShort } from '../model/pendingTexts'
import { EntryKindBadge } from './EntryKindBadge'
import text from './entryText.module.css'
import styles from './PendingEntryCard.module.css'

interface PendingEntryCardProps {
  entry: Entry
  onComplete: () => void
}

export function PendingEntryCard({ entry, onComplete }: PendingEntryCardProps) {
  const kind = entryKind(entry)

  return (
    <li className={styles.card}>
      <header className={styles.header}>
        <EntryKindBadge kind={kind} />
        <time dateTime={entry.occurredAt} className={styles.date}>
          {formatEntryDateTime(entry.occurredAt)}
        </time>
      </header>
      <p className={cx(text.said, styles.phrase, text[kind])}>
        {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
      </p>
      <p className={cx(text.correct, styles.phrase)}>{entry.correctedText}</p>
      <footer className={styles.footer}>
        <Badge tone="pending">{missingShort(entry)}</Badge>
        <Button variant="secondary" className={styles.complete} onClick={onComplete}>
          Completar
        </Button>
      </footer>
    </li>
  )
}
