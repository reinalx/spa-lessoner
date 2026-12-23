import { afterEach, describe, expect, it, vi } from 'vitest'
import { rememberSignedInUser } from '@/features/auth'
import type { EntryDraft } from './entryDraft'
import { clearUnsaved, loadUnsaved, storeUnsaved } from './draftStorage'

const draft: EntryDraft = {
  type: 'IMPROVEMENT',
  originalText: 'I have 30 years',
  correctedText: 'I am 30',
  explanation: 'Age',
  tagIds: ['tag-1', 'tag-2'],
  classSessionId: 'class-1',
}
const unsaved = { draft, attempt: { key: 'key-1', content: draft } }

describe('draftStorage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('keeps the draft and its attempt until they are cleared', () => {
    storeUnsaved(unsaved)
    expect(loadUnsaved()).toEqual(unsaved)

    clearUnsaved()
    expect(loadUnsaved()).toBeNull()
  })

  it('keeps the drafts of different slots apart', () => {
    storeUnsaved(unsaved, 'class-session')

    expect(loadUnsaved()).toBeNull()
    expect(loadUnsaved('class-session')).toEqual(unsaved)
    expect(localStorage.getItem('lessoner.entries.unsavedDraft.class-session')).not.toBeNull()

    clearUnsaved('class-session')
    expect(loadUnsaved('class-session')).toBeNull()
  })

  it.each([undefined, 'class-session'])('keeps the drafts of each user apart (slot %s)', (slot) => {
    rememberSignedInUser('ana')
    storeUnsaved(unsaved, slot)

    rememberSignedInUser('luis')
    expect(loadUnsaved(slot)).toBeNull()
    clearUnsaved(slot)

    rememberSignedInUser('ana')
    expect(loadUnsaved(slot)).toEqual(unsaved)
  })

  it('gives a draft without user only to the first one who logs in', () => {
    storeUnsaved(unsaved)

    rememberSignedInUser('ana')
    expect(loadUnsaved()).toEqual(unsaved)

    rememberSignedInUser('luis')
    expect(loadUnsaved()).toBeNull()
  })

  it('recovers a draft that has no attempt', () => {
    storeUnsaved({ draft, attempt: null })

    expect(loadUnsaved()).toEqual({ draft, attempt: null })
  })

  it('reads a draft saved before the tags existed as one without tags', () => {
    const before = {
      originalText: draft.originalText,
      correctedText: draft.correctedText,
      explanation: draft.explanation,
    }
    localStorage.setItem(
      'lessoner.entries.unsavedDraft',
      JSON.stringify({ version: 1, draft: before, attempt: { key: 'key-1', content: before } }),
    )

    expect(loadUnsaved()).toEqual({
      draft: { ...before, type: 'ERROR', tagIds: [], classSessionId: null },
      attempt: {
        key: 'key-1',
        content: { ...before, type: 'ERROR', tagIds: [], classSessionId: null },
      },
    })
  })

  it('reads a draft of version 1 as one without class', () => {
    const before = {
      originalText: draft.originalText,
      correctedText: draft.correctedText,
      explanation: draft.explanation,
      tagIds: draft.tagIds,
    }
    localStorage.setItem(
      'lessoner.entries.unsavedDraft',
      JSON.stringify({ version: 1, draft: before }),
    )

    expect(loadUnsaved()?.draft).toEqual({ ...before, type: 'ERROR', classSessionId: null })
  })

  it('stores the version 3 with the class and the type', () => {
    storeUnsaved(unsaved)

    expect(JSON.parse(localStorage.getItem('lessoner.entries.unsavedDraft') ?? '{}')).toMatchObject(
      {
        version: 3,
        draft: { classSessionId: 'class-1', type: 'IMPROVEMENT' },
      },
    )
  })

  it('reads a draft of version 2 as an error', () => {
    const before = { ...draft, type: undefined }
    localStorage.setItem(
      'lessoner.entries.unsavedDraft',
      JSON.stringify({ version: 2, draft: before }),
    )

    expect(loadUnsaved()?.draft.type).toBe('ERROR')
  })

  it('discards a draft whose type is unknown', () => {
    localStorage.setItem(
      'lessoner.entries.unsavedDraft',
      JSON.stringify({ version: 3, draft: { ...draft, type: 'TIP' } }),
    )

    expect(loadUnsaved()).toBeNull()
  })

  it('discards a draft whose class is not an id', () => {
    localStorage.setItem(
      'lessoner.entries.unsavedDraft',
      JSON.stringify({ version: 2, draft: { ...draft, classSessionId: 7 } }),
    )

    expect(loadUnsaved()).toBeNull()
  })

  it('discards a draft whose tags are not a list of ids', () => {
    localStorage.setItem(
      'lessoner.entries.unsavedDraft',
      JSON.stringify({ version: 1, draft: { ...draft, tagIds: [1] } }),
    )

    expect(loadUnsaved()).toBeNull()
  })

  it.each(['not json', '{"version":2,"draft":{}}', '{"version":1,"draft":{"originalText":1}}'])(
    'discards an unreadable value: %s',
    (stored) => {
      localStorage.setItem('lessoner.entries.unsavedDraft', stored)

      expect(loadUnsaved()).toBeNull()
    },
  )

  it('does not throw when storage does', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full')
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('denied')
    })

    expect(() => {
      storeUnsaved(unsaved)
    }).not.toThrow()
    expect(() => {
      clearUnsaved()
    }).not.toThrow()
    expect(loadUnsaved()).toBeNull()
  })
})
