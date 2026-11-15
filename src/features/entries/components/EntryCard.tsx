import { Card, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import { EditEntryButton } from './EditEntryButton'
import { EntryPhrases } from './EntryPhrases'
import styles from './EntryCard.module.css'

interface EntryCardProps {
  entry: Entry
  highlighted?: boolean
}

export function EntryCard({ entry, highlighted = false }: EntryCardProps) {
  return (
    <Card className={cx(styles.card, highlighted && styles.highlighted)}>
      <EntryPhrases
        entry={entry}
        pendingAction={<EditEntryButton entry={entry} variant="complete" />}
        trailing={<EditEntryButton entry={entry} />}
      />
      {entry.explanation && <p className={styles.explanation}>{entry.explanation}</p>}
      <TagList tags={entry.tags} />
    </Card>
  )
}
