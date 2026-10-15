import { ApiError } from '@/shared/api/ApiError'
import { isSessionEnded } from '@/features/auth'
import { ENTRY_FIELDS, type EntryField } from './entryDraft'

export type SaveFailure =
  | { kind: 'invalid'; fields: EntryField[] }
  | { kind: 'offline' }
  | { kind: 'keyReused' }
  | { kind: 'notFound' }
  | { kind: 'tagNotFound'; tagIds: string[] }
  | { kind: 'classInProgress' }
  | { kind: 'classNotFound' }
  | { kind: 'sessionEnded' }
  | { kind: 'unexpected' }

function isEntryField(name: string): name is EntryField {
  return (ENTRY_FIELDS as readonly string[]).includes(name)
}

function missingTagIds({ problem }: ApiError): string[] {
  const tagIds = problem.details?.tagIds
  return Array.isArray(tagIds) ? tagIds.filter((id) => typeof id === 'string') : []
}

export function saveFailure(error: unknown): SaveFailure {
  if (isSessionEnded(error)) return { kind: 'sessionEnded' }
  if (error instanceof ApiError) {
    if (error.status === 400 && error.code === 'VALIDATION_ERROR') {
      const fields = error.fieldErrors.map(({ field }) => field).filter(isEntryField)
      if (fields.length > 0) return { kind: 'invalid', fields }
    }
    if (error.status === 404 && error.code === 'ENTRY_NOT_FOUND') return { kind: 'notFound' }
    if (error.status === 404 && error.code === 'TAG_NOT_FOUND') {
      return { kind: 'tagNotFound', tagIds: missingTagIds(error) }
    }
    if (error.status === 404 && error.code === 'CLASS_SESSION_NOT_FOUND') {
      return { kind: 'classNotFound' }
    }
    if (error.status === 409 && error.code === 'CLASS_SESSION_ALREADY_ACTIVE') {
      return { kind: 'classInProgress' }
    }
    if (error.status === 409 && error.code === 'IDEMPOTENCY_KEY_REUSED') {
      return { kind: 'keyReused' }
    }
  }
  return error instanceof TypeError ? { kind: 'offline' } : { kind: 'unexpected' }
}
