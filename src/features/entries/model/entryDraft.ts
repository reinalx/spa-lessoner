import type { RegisterEntryRequest } from '../api/entriesApi'

export interface EntryDraft {
  originalText: string
  correctedText: string
  explanation: string
}

export type EntryField = keyof EntryDraft
export type FieldErrors = Partial<Record<EntryField, string>>

export const emptyDraft: EntryDraft = { originalText: '', correctedText: '', explanation: '' }

export const ENTRY_FIELDS: readonly EntryField[] = ['originalText', 'correctedText', 'explanation']

const FIELD_MESSAGES: Record<EntryField, string> = {
  originalText: 'Escribe lo que dijiste',
  correctedText: 'Escribe cómo se dice',
  explanation: 'Revisa la explicación',
}

export function messageFor(field: EntryField): string {
  return FIELD_MESSAGES[field]
}

export function draftErrors(draft: EntryDraft): FieldErrors {
  const errors: FieldErrors = {}
  if (draft.originalText.trim() === '') errors.originalText = FIELD_MESSAGES.originalText
  if (draft.correctedText.trim() === '') errors.correctedText = FIELD_MESSAGES.correctedText
  return errors
}

export function firstInvalidField(errors: FieldErrors): EntryField | undefined {
  return ENTRY_FIELDS.find((field) => errors[field] !== undefined)
}

export function toRequest(draft: EntryDraft): RegisterEntryRequest {
  const explanation = draft.explanation.trim()
  return {
    originalText: draft.originalText.trim(),
    correctedText: draft.correctedText.trim(),
    ...(explanation !== '' && { explanation }),
  }
}

export function sameContent(a: EntryDraft, b: EntryDraft): boolean {
  const left = toRequest(a)
  const right = toRequest(b)
  return (
    left.originalText === right.originalText &&
    left.correctedText === right.correctedText &&
    left.explanation === right.explanation
  )
}
