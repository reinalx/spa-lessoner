import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '@/shared/test/server'
import { entriesHandlers, type CapturedRegistration } from '../testing/entriesHandlers'
import { registerEntry } from './entriesApi'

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
