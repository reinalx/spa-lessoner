import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/test/server'
import { tagNamed } from '@/features/tags'
import {
  entriesHandlers,
  entry as anEntry,
  type CapturedEdit,
  type CapturedRegistration,
} from '../testing/entriesHandlers'
import { deleteEntry, editEntry, listEntries, registerEntry, restoreEntry } from './entriesApi'

const request = { originalText: 'I have 30 years', correctedText: 'I am 30 years old' }

describe('registerEntry', () => {
  it.each([
    ['201', entriesHandlers.registered],
    ['200', entriesHandlers.replayed],
  ])('sends the key and the body, and returns the entry on %s', async (_status, handler) => {
    let captured: CapturedRegistration | undefined
    server.use(handler((registration) => (captured = registration)))

    const entry = await registerEntry(request, 'key-1')

    expect(captured?.headers.get('Idempotency-Key')).toBe('key-1')
    expect(captured?.body).toEqual(request)
    expect(entry).toMatchObject({ ...request, explanation: null, pending: true })
  })

  it('sends the tags and returns them in the entry', async () => {
    const grammar = tagNamed('Gramática')
    let captured: CapturedRegistration | undefined
    server.use(entriesHandlers.registered((registration) => (captured = registration)))

    const entry = await registerEntry({ ...request, tagIds: [grammar.id] }, 'key-1')

    expect(captured?.body).toEqual({ ...request, tagIds: [grammar.id] })
    expect(entry.tags).toEqual([grammar])
  })

  it('fails when the server answers without an entry', async () => {
    server.use(http.post('/api/entries', () => new HttpResponse(null, { status: 201 })))

    await expect(registerEntry(request, 'key-1')).rejects.toThrow()
  })
})

describe('editEntry', () => {
  it('replaces the tags with the ones sent', async () => {
    const original = anEntry({ tags: [tagNamed('Gramática')] })
    const articles = tagNamed('Artículos')
    server.use(entriesHandlers.edited(original))

    const edited = await editEntry(original.id, { tagIds: [articles.id] })

    expect(edited.tags).toEqual([articles])
  })

  it('removes every tag with an empty list and keeps them when tagIds is absent', async () => {
    const original = anEntry({ tags: [tagNamed('Gramática')] })
    server.use(entriesHandlers.edited(original))

    expect((await editEntry(original.id, { correctedText: 'x' })).tags).toEqual(original.tags)
    expect((await editEntry(original.id, { tagIds: [] })).tags).toEqual([])
  })

  it('patches the entry with the changes and returns the edited entry', async () => {
    const original = anEntry({ tags: [tagNamed('Gramática')] })
    let captured: CapturedEdit | undefined
    server.use(entriesHandlers.edited(original, (edit) => (captured = edit)))

    const edited = await editEntry(original.id, { explanation: 'Age goes with to be' })

    expect(captured?.id).toBe(original.id)
    expect(captured?.body).toEqual({ explanation: 'Age goes with to be' })
    expect(edited).toMatchObject({
      id: original.id,
      explanation: 'Age goes with to be',
      pending: false,
    })
  })

  it('fails when the server answers without an entry', async () => {
    server.use(http.patch('/api/entries/:id', () => new HttpResponse(null, { status: 200 })))

    await expect(editEntry('an-id', { correctedText: 'x' })).rejects.toThrow()
  })
})

describe('deleteEntry', () => {
  it('deletes the entry by its id', async () => {
    let deleted: string | undefined
    server.use(entriesHandlers.remove((id) => (deleted = id)))

    await deleteEntry('an-id')

    expect(deleted).toBe('an-id')
  })

  it('fails with ENTRY_NOT_FOUND when the entry is gone', async () => {
    server.use(entriesHandlers.removeGone())

    await expect(deleteEntry('an-id')).rejects.toMatchObject({
      status: 404,
      code: 'ENTRY_NOT_FOUND',
    })
  })
})

describe('restoreEntry', () => {
  it('restores the entry and returns it', async () => {
    const deleted = anEntry()
    let restored: string | undefined
    server.use(entriesHandlers.restore(deleted, (id) => (restored = id)))

    await expect(restoreEntry(deleted.id)).resolves.toEqual(deleted)
    expect(restored).toBe(deleted.id)
  })
})

describe('listEntries', () => {
  const grammar = tagNamed('Gramática')
  const tenses = tagNamed('Tiempos verbales')
  const classId = crypto.randomUUID()
  const entries = [
    anEntry({ occurredAt: '2026-10-01T08:00:00Z', tags: [grammar], classSessionId: classId }),
    anEntry({ occurredAt: '2026-10-15T08:00:00Z', tags: [tenses], type: 'IMPROVEMENT' }),
    anEntry({ occurredAt: '2026-09-30T22:30:00Z', tags: [] }),
  ]

  it('repeats tagId and the mock lists the entries that have any of them', async () => {
    let query: URLSearchParams | undefined
    server.use(entriesHandlers.list(entries, (sent) => (query = sent)))

    const page = await listEntries({ tagId: [grammar.id, tenses.id], page: 0, size: 20 })

    expect(query?.getAll('tagId')).toEqual([grammar.id, tenses.id])
    expect(page.totalElements).toBe(2)
  })

  it('the mock reads the period in the time zone and combines the filters', async () => {
    server.use(entriesHandlers.list(entries))

    const october = await listEntries({
      occurredFrom: '2026-10-01',
      occurredTo: '2026-10-31',
      timeZone: 'Europe/Madrid',
      page: 0,
      size: 20,
    })
    const improvements = await listEntries({ type: 'IMPROVEMENT', page: 0, size: 1 })
    const withoutClass = await listEntries({ classSession: 'none', page: 0, size: 20 })
    const ofTheClass = await listEntries({ classSession: classId, page: 0, size: 20 })

    expect(october.totalElements).toBe(3)
    expect(improvements.totalElements).toBe(1)
    expect(withoutClass.totalElements).toBe(2)
    expect(ofTheClass.items).toEqual([entries[0]])
  })
})
