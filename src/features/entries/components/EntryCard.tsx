import { Badge, Card, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import { entryKind } from '../model/entryKind'
import { formatEntryTime } from '../model/entryTime'
import { CorrectedPhrase } from './CorrectedPhrase'
import { EditEntryButton } from './EditEntryButton'
import { EntryKindBadge } from './EntryKindBadge'
import styles from './EntryCard.module.css'

interface EntryCardProps {
  entry: Entry
  highlighted?: boolean
}

export function EntryCard({ entry, highlighted = false }: EntryCardProps) {
  const kind = entryKind(entry)

  return (
    <Card className={cx(styles.card, highlighted && styles.highlighted)}>
      <header className={styles.header}>
        <EntryKindBadge kind={kind} />
        <span className={styles.meta}>
          {entry.pending && (
            <>
              <Badge tone="pending">Pendiente</Badge>
              <EditEntryButton entry={entry} variant="complete" />
            </>
          )}
          <time dateTime={entry.occurredAt}>{formatEntryTime(entry.occurredAt)}</time>
          <EditEntryButton entry={entry} />
        </span>
      </header>
      <p className={cx(styles.said, styles[kind])}>
        <del>{entry.originalText}</del>
      </p>
      <p className={styles.correct}>
        <CorrectedPhrase original={entry.originalText} corrected={entry.correctedText} />
      </p>
      {entry.explanation && <p className={styles.explanation}>{entry.explanation}</p>}
      <TagList tags={entry.tags} />
    </Card>
  )
}
