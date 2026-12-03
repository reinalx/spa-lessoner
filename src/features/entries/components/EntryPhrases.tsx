import type { ReactNode } from 'react'
import { Badge, cx } from '@/shared/ui'
import type { Entry } from '../api/entriesApi'
import { entryKind } from '../model/entryKind'
import { formatEntryDateTime, formatEntryTime } from '../model/entryTime'
import { CorrectedPhrase } from './CorrectedPhrase'
import { EntryKindBadge } from './EntryKindBadge'
import { PendingDot } from './PendingDot'
import styles from './EntryPhrases.module.css'

interface EntryPhrasesProps {
  entry: Entry
  trailing?: ReactNode
  stamp?: ReactNode
  loggedLate?: boolean
}

export function EntryPhrases({ entry, trailing, stamp, loggedLate = false }: EntryPhrasesProps) {
  const kind = entryKind(entry)

  return (
    <>
      <header className={styles.header}>
        <EntryKindBadge kind={kind} />
        <span className={styles.meta}>
          {stamp ?? (
            <>
              {entry.pending && <PendingDot />}
              <span className={styles.stamp}>
                {loggedLate && <Badge tone="neutral">Apuntada después</Badge>}
                <time dateTime={entry.occurredAt}>
                  {loggedLate
                    ? formatEntryDateTime(entry.occurredAt)
                    : formatEntryTime(entry.occurredAt)}
                </time>
              </span>
            </>
          )}
          {trailing}
        </span>
      </header>
      <p className={cx(styles.said, styles[kind])}>
        {kind === 'error' ? <del>{entry.originalText}</del> : entry.originalText}
      </p>
      <p className={styles.correct}>
        <CorrectedPhrase original={entry.originalText} corrected={entry.correctedText} />
      </p>
    </>
  )
}
