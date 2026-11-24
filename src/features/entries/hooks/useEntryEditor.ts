import { useCallback, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { tagsQueryKeys } from '@/features/tags'
import type { Entry, EntryType } from '../api/entriesApi'
import {
  draftErrors,
  firstInvalidField,
  messageFor,
  TAG_GONE_MESSAGE,
  withoutTags,
  type EntryDraft,
  type EntryField,
  type FieldErrors,
} from '../model/entryDraft'
import { draftFromEntry, toEditRequest } from '../model/entryEdit'
import { saveFailure } from '../model/saveFailure'
import { useEditEntry } from './useEditEntry'

export type EditNotice = 'offline' | 'unexpected' | 'classInProgress' | 'classNotFound'

interface EntryEditorOptions {
  onSaved: (entry: Entry, result: { completed: boolean; movedFrom?: string | null }) => void
  onGone: () => void
  onUnchanged?: () => void
  onInvalid?: (field: EntryField) => void
}

export type EntryEditor = ReturnType<typeof useEntryEditor>

export function useEntryEditor(
  entry: Entry,
  { onSaved, onGone, onUnchanged, onInvalid }: EntryEditorOptions,
) {
  const queryClient = useQueryClient()
  const editing = useEditEntry()
  const [draft, setDraft] = useState<EntryDraft>(() => draftFromEntry(entry))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState<EditNotice | null>(null)
  const [tagsNotice, setTagsNotice] = useState<string | null>(null)

  const change = useCallback((field: EntryField, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }, [])

  const changeType = useCallback((type: EntryType) => {
    setDraft((current) => ({ ...current, type }))
  }, [])

  const changeTags = useCallback((tagIds: string[]) => {
    setDraft((current) => ({ ...current, tagIds }))
    setTagsNotice(null)
  }, [])

  const changeClass = useCallback((classSessionId: string | null) => {
    setDraft((current) => ({ ...current, classSessionId }))
    setNotice((current) => (current === 'classNotFound' ? null : current))
  }, [])

  const reject = (found: FieldErrors) => {
    setErrors(found)
    const field = firstInvalidField(found)
    if (field) onInvalid?.(field)
  }

  const handleFailure = (error: unknown) => {
    const failure = saveFailure(error)
    if (failure.kind === 'invalid') {
      reject(Object.fromEntries(failure.fields.map((field) => [field, messageFor(field)])))
    } else if (failure.kind === 'notFound') {
      invalidateDependentQueries(queryClient, 'entries')
      onGone()
    } else if (failure.kind === 'tagNotFound') {
      setDraft((current) => withoutTags(current, failure.tagIds))
      void queryClient.invalidateQueries({ queryKey: tagsQueryKeys.all })
      setTagsNotice(TAG_GONE_MESSAGE)
    } else if (failure.kind === 'classInProgress' || failure.kind === 'classNotFound') {
      setDraft((current) => ({ ...current, classSessionId: entry.classSessionId }))
      invalidateDependentQueries(queryClient, 'entries')
      setNotice(failure.kind)
    } else if (failure.kind !== 'sessionEnded') {
      setNotice(failure.kind === 'offline' ? 'offline' : 'unexpected')
    }
  }

  const submit = async (): Promise<Entry | undefined> => {
    if (editing.isPending) return undefined

    const found = draftErrors(draft)
    if (firstInvalidField(found)) {
      reject(found)
      return undefined
    }

    const request = toEditRequest(entry, draft)
    if (!request) {
      onUnchanged?.()
      return entry
    }

    setNotice(null)
    setTagsNotice(null)
    try {
      const saved = await editing.mutateAsync({ id: entry.id, request })
      invalidateDependentQueries(queryClient, 'entries')
      onSaved(saved, {
        completed: entry.pending && !saved.pending,
        ...(request.classSession && { movedFrom: entry.classSessionId }),
      })
      return saved
    } catch (error) {
      handleFailure(error)
      return undefined
    }
  }

  return {
    draft,
    errors,
    notice,
    tagsNotice,
    saving: editing.isPending,
    change,
    changeType,
    changeTags,
    changeClass,
    submit,
  }
}
