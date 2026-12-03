import type { EntryType, RegisterEntryRequest } from '../api/entriesApi'

export interface EntryDraft {
  type: EntryType
  originalText: string
  correctedText: string
  explanation: string
  tagIds: string[]
  classSessionId: string | null
}

export type EntryField = Exclude<keyof EntryDraft, 'type' | 'tagIds' | 'classSessionId'>
export type FieldErrors = Partial<Record<EntryField, string>>

export const emptyDraft: EntryDraft = {
  type: 'ERROR',
  originalText: '',
  correctedText: '',
  explanation: '',
  tagIds: [],
  classSessionId: null,
}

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

export function singleLine(text: string): string {
  return text.replace(/\s*\n\s*/g, ' ')
}

export function toRequest(draft: EntryDraft): RegisterEntryRequest {
  const explanation = draft.explanation.trim()
  return {
    type: draft.type,
    originalText: singleLine(draft.originalText).trim(),
    correctedText: singleLine(draft.correctedText).trim(),
    ...(explanation !== '' && { explanation }),
    ...(draft.tagIds.length > 0 && { tagIds: draft.tagIds }),
    ...(draft.classSessionId !== null && { classSession: { id: draft.classSessionId } }),
  }
}

export const TAG_GONE_MESSAGE =
  'Alguna etiqueta ya no existe y se ha quitado. Revisa las etiquetas y vuelve a guardar.'

export function withoutTags(draft: EntryDraft, tagIds: readonly string[]): EntryDraft {
  return { ...draft, tagIds: draft.tagIds.filter((id) => !tagIds.includes(id)) }
}

export function sameTagIds(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id) => b.includes(id))
}

export function sameContent(a: EntryDraft, b: EntryDraft): boolean {
  const left = toRequest(a)
  const right = toRequest(b)
  return (
    a.type === b.type &&
    left.originalText === right.originalText &&
    left.correctedText === right.correctedText &&
    left.explanation === right.explanation &&
    sameTagIds(a.tagIds, b.tagIds) &&
    a.classSessionId === b.classSessionId
  )
}
