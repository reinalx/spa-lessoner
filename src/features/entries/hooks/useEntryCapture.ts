import { useCallback, useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { tagsQueryKeys } from '@/features/tags'
import type { Entry, EntryType } from '../api/entriesApi'
import { NEW_CLASS_SESSION, type PrepareClass } from '../model/classFieldSlot'
import { clearUnsaved, loadUnsaved, storeUnsaved } from '../model/draftStorage'
import {
  draftErrors,
  emptyDraft,
  firstInvalidField,
  messageFor,
  TAG_GONE_MESSAGE,
  toRequest,
  withoutTags,
  type EntryDraft,
  type EntryField,
  type FieldErrors,
} from '../model/entryDraft'
import { keyForAttempt, type Attempt } from '../model/idempotencyKey'
import { saveFailure } from '../model/saveFailure'
import { useRegisterEntry } from './useRegisterEntry'

export type CaptureNotice = 'saved' | 'offline' | 'unexpected' | 'classInProgress' | 'classNotFound'

const SAVED_NOTICE_MS = 4000

interface EntryCaptureOptions {
  onSaved?: (entry: Entry) => void
  onInvalid?: (field: EntryField) => void
  draftSlot?: string
  savedMessage?: (entry: Entry) => string
  prepareClass?: PrepareClass
}

export function useEntryCapture({
  onSaved,
  onInvalid,
  draftSlot,
  savedMessage,
  prepareClass,
}: EntryCaptureOptions = {}) {
  const queryClient = useQueryClient()
  const registration = useRegisterEntry()
  const [initial] = useState(() => loadUnsaved(draftSlot))
  const [draft, setDraft] = useState<EntryDraft>(initial?.draft ?? emptyDraft)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState<CaptureNotice | null>(null)
  const [tagsNotice, setTagsNotice] = useState<string | null>(null)
  const [savedText, setSavedText] = useState<string | null>(null)
  const [preparing, setPreparing] = useState(false)
  const lastAttempt = useRef<Attempt | null>(initial?.attempt ?? null)
  const hasStoredDraft = useRef(initial !== null)

  useEffect(() => {
    if (notice !== 'saved') return
    const timer = setTimeout(() => {
      setNotice(null)
    }, SAVED_NOTICE_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [notice])

  useEffect(() => {
    if (hasStoredDraft.current) storeUnsaved({ draft, attempt: lastAttempt.current }, draftSlot)
  }, [draft, draftSlot])

  const change = useCallback((field: EntryField, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setNotice((current) => (current === 'saved' ? null : current))
  }, [])

  const changeType = useCallback((type: EntryType) => {
    setDraft((current) => ({ ...current, type }))
    setNotice((current) => (current === 'saved' ? null : current))
  }, [])

  const changeTags = useCallback((tagIds: string[]) => {
    setDraft((current) => ({ ...current, tagIds }))
    setTagsNotice(null)
    setNotice((current) => (current === 'saved' ? null : current))
  }, [])

  const changeClass = useCallback((classSessionId: string | null) => {
    setDraft((current) => ({ ...current, classSessionId }))
    setNotice((current) => (current === 'saved' || current === 'classNotFound' ? null : current))
  }, [])

  const releaseClass = useCallback(() => {
    if (!hasStoredDraft.current) setDraft((current) => ({ ...current, classSessionId: null }))
  }, [])

  const reject = (found: FieldErrors) => {
    setErrors(found)
    const field = firstInvalidField(found)
    if (field) onInvalid?.(field)
  }

  const handleSaved = (entry: Entry) => {
    clearUnsaved(draftSlot)
    hasStoredDraft.current = false
    lastAttempt.current = null
    setDraft((current) => ({ ...emptyDraft, classSessionId: current.classSessionId }))
    setErrors({})
    setTagsNotice(null)
    setSavedText(savedMessage?.(entry) ?? null)
    setNotice('saved')
    onSaved?.(entry)
  }

  const handleFailure = (error: unknown, content: EntryDraft) => {
    const failure = saveFailure(error)
    if (failure.kind === 'invalid') {
      reject(Object.fromEntries(failure.fields.map((field) => [field, messageFor(field)])))
      return
    }
    if (failure.kind === 'tagNotFound') {
      setDraft((current) => withoutTags(current, failure.tagIds))
      void queryClient.invalidateQueries({ queryKey: tagsQueryKeys.all })
      setTagsNotice(TAG_GONE_MESSAGE)
      return
    }
    if (failure.kind === 'classInProgress' || failure.kind === 'classNotFound') {
      lastAttempt.current = null
      setDraft((current) => ({ ...current, classSessionId: null }))
      invalidateDependentQueries(queryClient, 'entries')
      setNotice(failure.kind)
      return
    }
    if (failure.kind === 'keyReused') {
      lastAttempt.current = null
      storeUnsaved({ draft: content, attempt: null }, draftSlot)
    }
    if (failure.kind === 'sessionEnded') return
    setNotice(failure.kind === 'offline' ? 'offline' : 'unexpected')
  }

  const register = (content: EntryDraft) => {
    const attempt: Attempt = { key: keyForAttempt(content, lastAttempt.current), content }
    lastAttempt.current = attempt
    hasStoredDraft.current = true
    storeUnsaved({ draft: content, attempt }, draftSlot)
    registration.mutate(
      { request: toRequest(content), idempotencyKey: attempt.key },
      {
        onSuccess: handleSaved,
        onError: (error) => {
          handleFailure(error, content)
        },
      },
    )
  }

  const startClassThenRegister = (prepare: PrepareClass) => {
    setPreparing(true)
    prepare(draft)
      .then((prepared) => {
        setDraft(prepared)
        register(prepared)
      })
      .catch((error: unknown) => {
        const { kind } = saveFailure(error)
        if (kind !== 'sessionEnded') setNotice(kind === 'offline' ? 'offline' : 'unexpected')
      })
      .finally(() => {
        setPreparing(false)
      })
  }

  const save = () => {
    if (registration.isPending || preparing) return

    const found = draftErrors(draft)
    if (firstInvalidField(found)) {
      reject(found)
      return
    }

    setNotice(null)
    if (prepareClass && draft.classSessionId === NEW_CLASS_SESSION) {
      startClassThenRegister(prepareClass)
      return
    }
    register(draft)
  }

  return {
    draft,
    errors,
    notice,
    tagsNotice,
    savedText,
    saving: registration.isPending || preparing,
    change,
    changeType,
    changeTags,
    changeClass,
    releaseClass,
    save,
  }
}
