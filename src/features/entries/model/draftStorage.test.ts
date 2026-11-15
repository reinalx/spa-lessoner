import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearUnsaved, loadUnsaved, storeUnsaved } from './draftStorage'

const draft = { originalText: 'I have 30 years', correctedText: 'I am 30', explanation: 'Age' }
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

  it('recovers a draft that has no attempt', () => {
    storeUnsaved({ draft, attempt: null })

    expect(loadUnsaved()).toEqual({ draft, attempt: null })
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
