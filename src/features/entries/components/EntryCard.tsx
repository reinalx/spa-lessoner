import { Card, cx } from '@/shared/ui'
import { TagList } from '@/features/tags'
import type { Entry } from '../api/entriesApi'
import type { ClassFieldSlot } from '../model/classFieldSlot'
import { EditEntryButton } from './EditEntryButton'
import { EntryPhrases } from './EntryPhrases'
import styles from './EntryCard.module.css'

interface EntryCardProps {
  entry: Entry
  highlighted?: boolean
  loggedLate?: boolean
  renderClassField?: ClassFieldSlot
  onMoved?: (saved: Entry, movedFrom: string | null) => void
}

export function EntryCard({
  entry,
  highlighted = false,
  loggedLate = false,
  renderClassField,
  onMoved,
}: EntryCardProps) {
  const editing = { renderClassField, onMoved }
  return (
    <Card className={cx(styles.card, highlighted && styles.highlighted)}>
      <EntryPhrases
        entry={entry}
        loggedLate={loggedLate}
        pendingAction={<EditEntryButton entry={entry} variant="complete" {...editing} />}
        trailing={<EditEntryButton entry={entry} {...editing} />}
      />
      {entry.explanation && <p className={styles.explanation}>{entry.explanation}</p>}
      <TagList tags={entry.tags} />
    </Card>
  )
}
