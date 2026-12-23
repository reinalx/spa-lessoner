import { http, HttpResponse } from 'msw'
import type { components, operations } from '@/shared/api/schema'
import { CATALOG } from '@/features/tags'

type Entry = components['schemas']['Entry']
type EntryPage = components['schemas']['EntryPage']
type EntryHighlight = components['schemas']['EntryHighlight']
type TextRange = components['schemas']['TextRange']
type Tag = components['schemas']['Tag']
type RegisterEntryRequest = components['schemas']['RegisterEntryRequest']
type EditEntryRequest = components['schemas']['EditEntryRequest']
type Problem = components['schemas']['Problem']
type ClassSession = components['schemas']['ClassSession']
type EntryDetail = components['schemas']['EntryDetail']
type Status =
  | keyof operations['registerEntry']['responses']
  | keyof operations['getEntry']['responses']
  | keyof operations['editEntry']['responses']
  | keyof operations['listEntries']['responses']
  | keyof operations['deleteEntry']['responses']
  | keyof operations['restoreEntry']['responses']

const ENTRIES_URL = '/api/entries'
const ENTRY_URL = '/api/entries/:id'
const PENDING_COUNT_URL = '/api/entries/pending/count'
const RESTORE_URL = '/api/entries/:id/restore'

export interface CapturedRegistration {
  body: RegisterEntryRequest
  headers: Headers
}

export interface CapturedEdit {
  id: string
  body: EditEntryRequest
  headers: Headers
}

type OnEdit = (edit: CapturedEdit) => void
type OnRequest = (registration: CapturedRegistration) => void

export function entry(overrides: Partial<Entry> = {}): Entry {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    originalText: 'I have 30 years.',
    correctedText: 'I am 30 years old.',
    type: 'ERROR',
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

export function entryDetail(
  overrides: Partial<Entry> = {},
  classSession: ClassSession | null = null,
): EntryDetail {
  return { entry: entry(overrides), classSession, review: null }
}

function tagsOf(tagIds: readonly string[] | null | undefined): Tag[] {
  return CATALOG.filter(({ id }) => tagIds?.includes(id))
}

function entryFrom(body: RegisterEntryRequest, classSessionId: string | null): Entry {
  const tags = tagsOf(body.tagIds)
  return entry({
    type: body.type ?? 'ERROR',
    originalText: body.originalText,
    correctedText: body.correctedText,
    explanation: body.explanation ?? null,
    pending: !body.explanation || !tags.length,
    tags,
    classSessionId,
  })
}

export function entryPage(
  entries: readonly Entry[],
  { page, size }: { page: number; size: number },
): EntryPage {
  return {
    items: entries.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: entries.length,
    totalPages: Math.ceil(entries.length / size),
  }
}

function localDay(instant: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date(instant))
}

function matchesListQuery(candidate: Entry, query: URLSearchParams): boolean {
  const pending = query.get('pending')
  const from = query.get('occurredFrom')
  const to = query.get('occurredTo')
  const day = localDay(candidate.occurredAt, query.get('timeZone') ?? 'UTC')
  const type = query.get('type')
  const tagIds = query.getAll('tagId')
  const untagged = query.get('untagged') === 'true'
  const matchesTags =
    (tagIds.length === 0 && !untagged) ||
    candidate.tags.some(({ id }) => tagIds.includes(id)) ||
    (untagged && candidate.tags.length === 0)
  const classSession = query.get('classSession')
  return (
    (pending === null || candidate.pending === (pending === 'true')) &&
    (from === null || day >= from) &&
    (to === null || day <= to) &&
    (type === null || candidate.type === type) &&
    matchesTags &&
    (classSession === null ||
      candidate.classSessionId === (classSession === 'none' ? null : classSession))
  )
}

function folded(text: string): string {
  return Array.from(text, (char) =>
    char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().charAt(0),
  ).join('')
}

function rangesOf(text: string | null, term: string): TextRange[] {
  if (!text) return []
  const haystack = folded(text)
  const needle = folded(term)
  const ranges: TextRange[] = []
  for (
    let start = haystack.indexOf(needle);
    start >= 0;
    start = haystack.indexOf(needle, start + 1)
  ) {
    ranges.push({ start, end: start + needle.length })
  }
  return ranges
}

function highlightOf(candidate: Entry, term: string): EntryHighlight {
  return {
    entryId: candidate.id,
    originalText: rangesOf(candidate.originalText, term),
    correctedText: rangesOf(candidate.correctedText, term),
    explanation: rangesOf(candidate.explanation, term),
    tags: candidate.tags
      .map((tag) => ({ tagId: tag.id, ranges: rangesOf(tag.name, term) }))
      .filter(({ ranges }) => ranges.length > 0),
  }
}

function hasMatch({ originalText, correctedText, explanation, tags }: EntryHighlight): boolean {
  return (
    [originalText, correctedText, explanation].some((ranges) => ranges.length > 0) ||
    tags.length > 0
  )
}

type SearchTerms = Readonly<Record<string, string>>

function listing(
  entries: readonly Entry[] | (() => readonly Entry[]),
  onRequest?: (query: URLSearchParams) => void,
  terms: SearchTerms = {},
) {
  return http.get(ENTRIES_URL, ({ request }) => {
    const query = new URL(request.url).searchParams
    onRequest?.(query)
    const all = typeof entries === 'function' ? entries() : entries
    const filtered = all.filter((candidate) => matchesListQuery(candidate, query))
    const pageable = {
      page: Number(query.get('page') ?? 0),
      size: Number(query.get('size') ?? 20),
    }
    const q = query.get('q')
    if (q === null) return HttpResponse.json(entryPage(filtered, pageable))

    const term = terms[q] ?? q
    const found = filtered
      .map((candidate) => ({ candidate, highlight: highlightOf(candidate, term) }))
      .filter(({ highlight }) => hasMatch(highlight))
    const page = entryPage(
      found.map(({ candidate }) => candidate),
      pageable,
    )
    const shown = new Set(page.items.map(({ id }) => id))
    return HttpResponse.json({
      ...page,
      highlights: found
        .filter(({ candidate }) => shown.has(candidate.id))
        .map(({ highlight }) => highlight),
    })
  })
}

function problem(status: Status, code: string, title: string, extra: Partial<Problem> = {}) {
  const body: Problem = { type: 'about:blank', title, status, code, ...extra }
  return HttpResponse.json(body, {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  })
}

function tagNotFound(tagIds: string[]) {
  return problem(404, 'TAG_NOT_FOUND', 'Not Found', { details: { tagIds } })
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
    (body) =>
      HttpResponse.json(entryFrom(body, body.classSession?.id ?? classSessionId), { status }),
    onRequest,
  )
}

function classInProgress(activeSession: ClassSession) {
  return problem(409, 'CLASS_SESSION_ALREADY_ACTIVE', 'Conflict', { details: { activeSession } })
}

function classNotFound() {
  return problem(404, 'CLASS_SESSION_NOT_FOUND', 'Not Found')
}

function editedFrom(original: Entry, body: EditEntryRequest): Entry {
  const written = body.explanation === undefined ? original.explanation : body.explanation
  const explanation = written?.trim() ? written.trim() : null
  const tags = body.tagIds ? tagsOf(body.tagIds) : original.tags
  return {
    ...original,
    type: body.type ?? original.type,
    originalText: body.originalText ?? original.originalText,
    correctedText: body.correctedText ?? original.correctedText,
    explanation,
    tags,
    classSessionId: body.classSession ? body.classSession.id : original.classSessionId,
    pending: !explanation || !tags.length,
    updatedAt: new Date().toISOString(),
  }
}

function editing(respond: (body: EditEntryRequest, id: string) => Response, onEdit?: OnEdit) {
  return http.patch(ENTRY_URL, async ({ request, params }) => {
    const body = (await request.json()) as EditEntryRequest
    const id = String(params.id)
    onEdit?.({ id, body, headers: request.headers })
    return respond(body, id)
  })
}

export const entriesHandlers = {
  list: (
    entries: readonly Entry[] | (() => readonly Entry[]),
    onRequest?: (query: URLSearchParams) => void,
  ) => listing(entries, onRequest),

  searchExpectd: (
    entries: readonly Entry[] | (() => readonly Entry[]),
    onRequest?: (query: URLSearchParams) => void,
  ) => listing(entries, onRequest, { expectd: 'expected' }),

  searchNoMatches: () =>
    http.get(ENTRIES_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      if (query.get('q') === null) return undefined
      return HttpResponse.json({
        ...entryPage([], { page: 0, size: Number(query.get('size') ?? 20) }),
        highlights: [],
      })
    }),

  searchUnavailable: (onRequest?: (query: URLSearchParams) => void) =>
    http.get(ENTRIES_URL, ({ request }) => {
      const query = new URL(request.url).searchParams
      if (query.get('q') === null) return undefined
      onRequest?.(query)
      return problem(500, 'INTERNAL_ERROR', 'Error')
    }),

  listEmpty: () => entriesHandlers.list([]),

  listPending: () => http.get(ENTRIES_URL, () => new Promise<never>(() => undefined)),

  listHeld: () => {
    let release: () => void = () => undefined
    const held = new Promise<void>((resolve) => {
      release = resolve
    })
    const handler = http.get(ENTRIES_URL, async () => {
      await held
    })
    return { handler, release }
  },

  listUnavailable: () => http.get(ENTRIES_URL, () => problem(500, 'INTERNAL_ERROR', 'Error')),

  pendingListUnavailable: () =>
    http.get(ENTRIES_URL, ({ request }) =>
      new URL(request.url).searchParams.get('pending') === 'true'
        ? problem(500, 'INTERNAL_ERROR', 'Error')
        : undefined,
    ),

  pendingCount: (count: number | (() => number), onRequest?: () => void) =>
    http.get(PENDING_COUNT_URL, () => {
      onRequest?.()
      return HttpResponse.json({ count: typeof count === 'function' ? count() : count })
    }),

  pendingCountUnavailable: () =>
    http.get(PENDING_COUNT_URL, () => problem(500, 'INTERNAL_ERROR', 'Error')),

  listPageUnavailable: (page: number) =>
    http.get(ENTRIES_URL, ({ request }) =>
      Number(new URL(request.url).searchParams.get('page')) === page
        ? problem(500, 'INTERNAL_ERROR', 'Error')
        : undefined,
    ),

  detail: (detail: EntryDetail | ((id: string) => EntryDetail), onRequest?: (id: string) => void) =>
    http.get(ENTRY_URL, ({ params }) => {
      const id = String(params.id)
      onRequest?.(id)
      return HttpResponse.json(typeof detail === 'function' ? detail(id) : detail)
    }),

  detailNotFound: () => http.get(ENTRY_URL, () => problem(404, 'ENTRY_NOT_FOUND', 'Not Found')),

  detailUnavailable: () => http.get(ENTRY_URL, () => problem(500, 'INTERNAL_ERROR', 'Error')),

  detailPending: () => http.get(ENTRY_URL, () => new Promise<never>(() => undefined)),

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

  registerClassInProgress: (activeSession: ClassSession, onRequest?: OnRequest) =>
    registering(() => classInProgress(activeSession), onRequest),

  registerClassNotFound: (onRequest?: OnRequest) => registering(() => classNotFound(), onRequest),

  registerTagNotFound: (...tagIds: string[]) => registering(() => tagNotFound(tagIds)),

  sessionExpired: () => registering(() => problem(401, 'SESSION_EXPIRED', 'Unauthorized')),

  edited: (original: Entry, onEdit?: OnEdit) =>
    editing((body) => HttpResponse.json(editedFrom(original, body)), onEdit),

  editInvalid: (...fields: string[]) =>
    editing(() =>
      problem(400, 'VALIDATION_ERROR', 'Bad Request', {
        errors: fields.map((field) => ({ field, message: 'size must be between 0 and 2000' })),
      }),
    ),

  editNotFound: () => editing(() => problem(404, 'ENTRY_NOT_FOUND', 'Not Found')),

  editClassInProgress: (activeSession: ClassSession, onEdit?: OnEdit) =>
    editing(() => classInProgress(activeSession), onEdit),

  editClassNotFound: (onEdit?: OnEdit) => editing(() => classNotFound(), onEdit),

  editTagNotFound: (...tagIds: string[]) => editing(() => tagNotFound(tagIds)),

  editOffline: (onEdit?: OnEdit) => editing(() => HttpResponse.error(), onEdit),

  editServerError: (onEdit?: OnEdit) =>
    editing(() => problem(500, 'INTERNAL_ERROR', 'Error'), onEdit),

  editSessionExpired: () => editing(() => problem(401, 'SESSION_EXPIRED', 'Unauthorized')),

  remove: (onDelete?: (id: string) => void) =>
    http.delete(ENTRY_URL, ({ params }) => {
      onDelete?.(String(params.id))
      return new HttpResponse(null, { status: 204 })
    }),

  removeGone: () => http.delete(ENTRY_URL, () => problem(404, 'ENTRY_NOT_FOUND', 'Not Found')),

  removeUnavailable: () => http.delete(ENTRY_URL, () => HttpResponse.error()),

  restore: (restored: Entry, onRestore?: (id: string) => void) =>
    http.post(RESTORE_URL, ({ params }) => {
      onRestore?.(String(params.id))
      return HttpResponse.json(restored)
    }),

  restoreGone: () => http.post(RESTORE_URL, () => problem(404, 'ENTRY_NOT_FOUND', 'Not Found')),

  restoreUnavailable: () => http.post(RESTORE_URL, () => HttpResponse.error()),
}
