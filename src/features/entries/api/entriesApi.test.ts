import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/test/server'
import {
  entriesHandlers,
  entry as anEntry,
  type CapturedEdit,
  type CapturedRegistration,
} from '../testing/entriesHandlers'
import { editEntry, registerEntry } from './entriesApi'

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

  it('fails when the server answers without an entry', async () => {
    server.use(http.post('/api/entries', () => new HttpResponse(null, { status: 201 })))

    await expect(registerEntry(request, 'key-1')).rejects.toThrow()
  })
})

describe('editEntry', () => {
  it('patches the entry with the changes and returns the edited entry', async () => {
    const original = anEntry()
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
