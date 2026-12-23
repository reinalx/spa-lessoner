import { http, HttpResponse } from 'msw'
import type { components, operations } from '@/shared/api/schema'
import type { ClassSession } from '../model/classSession'
import { monthKey } from '@/shared/format/month'

type Status<Operation extends keyof operations> = keyof operations[Operation]['responses']
type ClassSessionEntries = components['schemas']['ClassSessionEntries']
type ClassSessionSummary = components['schemas']['ClassSessionSummary']
type ClassSessionOverview = components['schemas']['ClassSessionOverview']
type ClassSessionPage = components['schemas']['ClassSessionPage']
type StartRequest = components['schemas']['StartClassSessionRequest']
type UpdateRequest = components['schemas']['UpdateClassSessionRequest']

const COLLECTION_URL = '/api/class-sessions'
const ACTIVE_URL = '/api/class-sessions/active'
const DETAIL_URL = '/api/class-sessions/:id'
const ENTRIES_URL = '/api/class-sessions/:id/entries'
const FINISH_URL = '/api/class-sessions/:id/finish'
const SUMMARY_URL = '/api/class-sessions/:id/summary'

export function classSession(overrides: Partial<ClassSession> = {}): ClassSession {
  return {
    id: '5d4a1c1e-6a52-4a39-9a8a-2f6ad2b3c001',
    title: null,
    note: null,
    startedAt: new Date().toISOString(),
    endedAt: null,
    ...overrides,
  }
}

export function classSessionEntries(
  entries: ClassSessionEntries['entries'] = [],
  overrides: Partial<ClassSessionEntries> = {},
): ClassSessionEntries {
  const improvementCount = entries.filter(({ type }) => type === 'IMPROVEMENT').length
  return {
    errorCount: entries.length - improvementCount,
    improvementCount,
    entries,
    ...overrides,
  }
}

export function classSessionSummary(
  overrides: Partial<ClassSessionSummary> = {},
): ClassSessionSummary {
  return {
    session: classSession({ endedAt: new Date().toISOString() }),
    durationMinutes: 65,
    entryCount: 0,
    errorCount: 0,
    improvementCount: 0,
    pendingCount: 0,
    topTags: [],
    ...overrides,
  }
}

export function classSessionOverview(
  overrides: Partial<ClassSessionOverview> = {},
): ClassSessionOverview {
  return {
    session: classSession({
      id: crypto.randomUUID(),
      endedAt: new Date().toISOString(),
    }),
    durationMinutes: 65,
    entryCount: 0,
    errorCount: 0,
    improvementCount: 0,
    pendingCount: 0,
    ...overrides,
  }
}

function pageOf(
  overviews: readonly ClassSessionOverview[],
  { timeZone, page, size }: { timeZone: string; page: number; size: number },
): ClassSessionPage {
  const monthOf = ({ session }: ClassSessionOverview) => monthKey(session.startedAt, timeZone)
  const items = overviews.slice(page * size, (page + 1) * size)
  const months = [...new Set(items.map(monthOf))].map((month) => ({
    month,
    classCount: overviews.filter((overview) => monthOf(overview) === month).length,
  }))
  return {
    items,
    months,
    page,
    size,
    totalElements: overviews.length,
    totalPages: Math.ceil(overviews.length / size),
  }
}

function problem(status: number, code: string, title: string, extra: object = {}) {
  return HttpResponse.json(
    { type: 'about:blank', title, status, code, ...extra },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

export const classSessionHandlers = {
  list: (
    overviews: readonly ClassSessionOverview[] | (() => readonly ClassSessionOverview[]),
    onRequest?: (query: URLSearchParams) => void,
  ) =>
    http.get(COLLECTION_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      onRequest?.(query)
      return HttpResponse.json(
        pageOf(typeof overviews === 'function' ? overviews() : overviews, {
          timeZone: query.get('timeZone') ?? 'UTC',
          page: Number(query.get('page') ?? 0),
          size: Number(query.get('size') ?? 20),
        }),
      )
    }),

  listEmpty: () => classSessionHandlers.list([]),

  listPending: () => http.get(COLLECTION_URL, () => new Promise<never>(() => undefined)),

  listUnavailable: () =>
    http.get(COLLECTION_URL, () =>
      problem(500 satisfies Status<'listClassSessions'>, 'INTERNAL_ERROR', 'Error'),
    ),

  listPageUnavailable: (page: number) =>
    http.get(COLLECTION_URL, ({ request }) =>
      Number(new URL(request.url).searchParams.get('page')) === page
        ? problem(500 satisfies Status<'listClassSessions'>, 'INTERNAL_ERROR', 'Error')
        : undefined,
    ),

  none: () => http.get(ACTIVE_URL, () => new HttpResponse(null, { status: 204 })),

  active: (session: ClassSession | (() => ClassSession)) =>
    http.get(ACTIVE_URL, () =>
      HttpResponse.json(typeof session === 'function' ? session() : session),
    ),

  activeNow: (read: () => ClassSession | null) =>
    http.get(ACTIVE_URL, () => {
      const session = read()
      return session ? HttpResponse.json(session) : new HttpResponse(null, { status: 204 })
    }),

  activePending: () => http.get(ACTIVE_URL, () => new Promise<never>(() => undefined)),

  activeUnavailable: () =>
    http.get(ACTIVE_URL, () =>
      problem(500 satisfies Status<'getActiveClassSession'>, 'INTERNAL_ERROR', 'Error'),
    ),

  entries: (id: string, data: ClassSessionEntries | (() => ClassSessionEntries)) =>
    http.get(ENTRIES_URL, ({ params }) =>
      params.id === id
        ? HttpResponse.json(typeof data === 'function' ? data() : data)
        : problem(404, 'CLASS_SESSION_NOT_FOUND', 'Not Found'),
    ),

  entriesUnavailable: (id: string) =>
    http.get(ENTRIES_URL, ({ params }) =>
      params.id === id
        ? problem(500 satisfies Status<'listClassSessionEntries'>, 'INTERNAL_ERROR', 'Error')
        : problem(404, 'CLASS_SESSION_NOT_FOUND', 'Not Found'),
    ),

  startAccepted: (onRequest?: (request: StartRequest) => void) =>
    http.post(COLLECTION_URL, async ({ request }) => {
      const body = (await request.json()) as StartRequest
      onRequest?.(body)
      return HttpResponse.json(
        classSession({ title: body.title ?? null, note: body.note ?? null }),
        { status: 201 satisfies Status<'startClassSession'> },
      )
    }),

  startConflict: (activeSession: ClassSession) =>
    http.post(COLLECTION_URL, () =>
      problem(
        409 satisfies Status<'startClassSession'>,
        'CLASS_SESSION_ALREADY_ACTIVE',
        'Conflict',
        { details: { activeSession } },
      ),
    ),

  startPending: () => http.post(COLLECTION_URL, () => new Promise<never>(() => undefined)),

  startOffline: () => http.post(COLLECTION_URL, () => HttpResponse.error()),

  startUnavailable: () =>
    http.post(COLLECTION_URL, () =>
      problem(500 satisfies Status<'startClassSession'>, 'INTERNAL_ERROR', 'Error'),
    ),

  updateAccepted: (session: ClassSession, onRequest?: (request: UpdateRequest) => void) =>
    http.patch(DETAIL_URL, async ({ request }) => {
      const body = (await request.json()) as UpdateRequest
      onRequest?.(body)
      return HttpResponse.json({ ...session, title: body.title ?? null, note: body.note ?? null })
    }),

  updatePending: () => http.patch(DETAIL_URL, () => new Promise<never>(() => undefined)),

  updateOffline: () => http.patch(DETAIL_URL, () => HttpResponse.error()),

  finishAccepted: (finished: ClassSession, onRequest?: () => void) =>
    http.post(FINISH_URL, () => {
      onRequest?.()
      return HttpResponse.json(finished)
    }),

  finishAlreadyFinished: () =>
    http.post(FINISH_URL, () =>
      problem(
        409 satisfies Status<'finishClassSession'>,
        'CLASS_SESSION_ALREADY_FINISHED',
        'Conflict',
      ),
    ),

  finishPending: () => http.post(FINISH_URL, () => new Promise<never>(() => undefined)),

  finishOffline: () => http.post(FINISH_URL, () => HttpResponse.error()),

  finishUnavailable: () =>
    http.post(FINISH_URL, () =>
      problem(500 satisfies Status<'finishClassSession'>, 'INTERNAL_ERROR', 'Error'),
    ),

  summary: (id: string, data: ClassSessionSummary | (() => ClassSessionSummary)) =>
    http.get(SUMMARY_URL, ({ params }) =>
      params.id === id
        ? HttpResponse.json(typeof data === 'function' ? data() : data)
        : problem(404, 'CLASS_SESSION_NOT_FOUND', 'Not Found'),
    ),

  summaryNotFound: () =>
    http.get(SUMMARY_URL, () =>
      problem(
        404 satisfies Status<'getClassSessionSummary'>,
        'CLASS_SESSION_NOT_FOUND',
        'Not Found',
      ),
    ),

  summaryUnavailable: (id: string) =>
    http.get(SUMMARY_URL, ({ params }) =>
      params.id === id
        ? problem(500 satisfies Status<'getClassSessionSummary'>, 'INTERNAL_ERROR', 'Error')
        : problem(404, 'CLASS_SESSION_NOT_FOUND', 'Not Found'),
    ),
}
