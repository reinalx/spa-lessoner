import { http, HttpResponse } from 'msw'
import type { components, operations } from '@/shared/api/schema'

type Entry = components['schemas']['Entry']
type RegisterEntryRequest = components['schemas']['RegisterEntryRequest']
type Problem = components['schemas']['Problem']
type Status = keyof operations['registerEntry']['responses']

const ENTRIES_URL = '/api/entries'

export interface CapturedRegistration {
  body: RegisterEntryRequest
  headers: Headers
}

type OnRequest = (registration: CapturedRegistration) => void

export function entry(overrides: Partial<Entry> = {}): Entry {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    originalText: 'I have 30 years.',
    correctedText: 'I am 30 years old.',
    explanation: null,
    pending: true,
    tags: [],
    classSessionId: null,
    occurredAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  }
}

function entryFrom(body: RegisterEntryRequest, classSessionId: string | null): Entry {
  return entry({
    originalText: body.originalText,
    correctedText: body.correctedText,
    explanation: body.explanation ?? null,
    pending: !body.explanation,
    classSessionId,
  })
}

function problem(status: Status, code: string, title: string, extra: Partial<Problem> = {}) {
  const body: Problem = { type: 'about:blank', title, status, code, ...extra }
  return HttpResponse.json(body, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

function registering(respond: (body: RegisterEntryRequest) => Response, onRequest?: OnRequest) {
  return http.post(ENTRIES_URL, async ({ request }) => {
    const body = (await request.json()) as RegisterEntryRequest
    onRequest?.({ body, headers: request.headers })
    return respond(body)
  })
}

function answering(status: 200 | 201, onRequest?: OnRequest, classSessionId: string | null = null) {
  return registering(
    (body) => HttpResponse.json(entryFrom(body, classSessionId), { status }),
    onRequest,
  )
}

export const entriesHandlers = {
  registered: (onRequest?: OnRequest, classSessionId: string | null = null) =>
    answering(201, onRequest, classSessionId),

  replayed: (onRequest?: OnRequest) => answering(200, onRequest),

  invalid: (...fields: string[]) =>
    registering(() =>
      problem(400, 'VALIDATION_ERROR', 'Bad Request', {
        errors: fields.map((field) => ({ field, message: 'must not be blank' })),
      }),
    ),

  offline: (onRequest?: OnRequest) => registering(() => HttpResponse.error(), onRequest),

  serverError: (onRequest?: OnRequest) =>
    registering(() => problem(500, 'INTERNAL_ERROR', 'Error'), onRequest),

  keyReused: (onRequest?: OnRequest) =>
    registering(() => problem(409, 'IDEMPOTENCY_KEY_REUSED', 'Conflict'), onRequest),

  sessionExpired: () => registering(() => problem(401, 'SESSION_EXPIRED', 'Unauthorized')),
}
