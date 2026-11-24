import type { Entry } from '@/features/entries'
import { useClassSessionLabel } from '../hooks/useClassSessionLabel'
import { pendingStampText } from '../model/pendingStamp'

export function PendingEntryStamp({ entry }: { entry: Entry }) {
  const { session } = useClassSessionLabel(entry.classSessionId)

  return <time dateTime={entry.occurredAt}>{pendingStampText(entry.occurredAt, session)}</time>
}
