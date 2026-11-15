import { Badge } from '@/shared/ui'
import type { EntryKind } from '../model/entryKind'

const KIND_LABELS = { error: 'Error', improvement: 'Mejora' } satisfies Record<EntryKind, string>

export function EntryKindBadge({ kind }: { kind: EntryKind }) {
  return <Badge tone={kind}>{KIND_LABELS[kind]}</Badge>
}
