import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'

type TagOverview = components['schemas']['TagOverview']
type Problem = components['schemas']['Problem']

const TAGS_URL = '/api/tags'
const DELETED_URL = '/api/tags/deleted'
const TAG_URL = '/api/tags/:id'

function tag(id: number, name: string, color: TagOverview['color']): TagOverview {
  const uuid = `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`
  return { id: uuid, name, color, entryCount: 0 }
}

// What the server answers while no entry has used any tag: all of them, by name.
export const CATALOG: readonly TagOverview[] = [
  tag(1, 'Artículos', 'LIME'),
  tag(2, 'Collocations', 'CYAN'),
  tag(3, 'False friends', 'PURPLE'),
  tag(4, 'Gramática', 'INDIGO'),
  tag(5, 'Orden de palabras', 'YELLOW'),
  tag(6, 'Ortografía', 'SLATE'),
  tag(7, 'Phrasal verbs', 'RED'),
  tag(8, 'Preposiciones', 'ORANGE'),
  tag(9, 'Pronunciación', 'TEAL'),
  tag(10, 'Tiempos verbales', 'GREEN'),
  tag(11, 'Traducción literal', 'SKY'),
  tag(12, 'Vocabulario', 'PINK'),
]

export function tagNamed(name: string): TagOverview {
  const found = CATALOG.find((candidate) => candidate.name === name)
  if (!found) throw new Error(`The catalog has no tag named ${name}`)
  return found
}

export function mostUsed(...names: string[]): TagOverview[] {
  const first = names.map(tagNamed)
  return [...first, ...CATALOG.filter((candidate) => !first.includes(candidate))]
}

export function newTag(name: string, entryCount = 0): TagOverview {
  return { id: crypto.randomUUID(), name, color: 'SLATE', entryCount }
}

type Tags = readonly TagOverview[] | (() => readonly TagOverview[])
type OnName = (name: string) => void

const read = (tags: Tags) => [...(typeof tags === 'function' ? tags() : tags)]

function problem(status: number, code: string, details?: Record<string, unknown>) {
  const body: Problem = { type: 'about:blank', title: 'Error', status, code }
  return HttpResponse.json(
    { ...body, ...(details && { details }) },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  )
}

async function sentName(request: Request): Promise<string> {
  const { name } = (await request.json()) as components['schemas']['TagNameRequest']
  return name
}

const conflict = (code: 'TAG_NAME_IN_USE' | 'TAG_NAME_DELETED', existing: TagOverview) =>
  problem(409, code, { tagId: existing.id, name: existing.name })

export const tagsHandlers = {
  list: (tags: Tags = CATALOG, onRequest?: () => void) =>
    http.get(TAGS_URL, () => {
      onRequest?.()
      return HttpResponse.json(read(tags))
    }),

  listError: (onRequest?: () => void) =>
    http.get(TAGS_URL, () => {
      onRequest?.()
      return problem(500, 'INTERNAL_ERROR')
    }),

  listPending: () => http.get(TAGS_URL, () => new Promise<Response>(() => undefined)),

  listDeleted: (tags: Tags = []) => http.get(DELETED_URL, () => HttpResponse.json(read(tags))),

  create: (onCreate?: (tag: TagOverview) => void) =>
    http.post(TAGS_URL, async ({ request }) => {
      const created = newTag(await sentName(request))
      onCreate?.(created)
      return HttpResponse.json(created, { status: 201 })
    }),

  createRecovered: (recovered: TagOverview, onName?: OnName) =>
    http.post(TAGS_URL, async ({ request }) => {
      onName?.(await sentName(request))
      return HttpResponse.json(recovered)
    }),

  createConflict: (existing: TagOverview) =>
    http.post(TAGS_URL, () => conflict('TAG_NAME_IN_USE', existing)),

  createError: () => http.post(TAGS_URL, () => problem(500, 'INTERNAL_ERROR')),

  createOffline: () => http.post(TAGS_URL, () => HttpResponse.error()),

  rename: (tags: Tags, onRename?: (renamed: TagOverview) => void) =>
    http.patch(TAG_URL, async ({ request, params }) => {
      const current = read(tags).find(({ id }) => id === params.id)
      if (!current) return problem(404, 'TAG_NOT_FOUND')
      const renamed = { ...current, name: await sentName(request) }
      onRename?.(renamed)
      return HttpResponse.json(renamed)
    }),

  renameConflict: (code: 'TAG_NAME_IN_USE' | 'TAG_NAME_DELETED', existing: TagOverview) =>
    http.patch(TAG_URL, () => conflict(code, existing)),

  renameNotFound: () => http.patch(TAG_URL, () => problem(404, 'TAG_NOT_FOUND')),

  renameOffline: () => http.patch(TAG_URL, () => HttpResponse.error()),

  remove: (onRemove?: (id: string) => void) =>
    http.delete(TAG_URL, ({ params }) => {
      onRemove?.(String(params.id))
      return new HttpResponse(null, { status: 204 })
    }),

  removeNotFound: () => http.delete(TAG_URL, () => problem(404, 'TAG_NOT_FOUND')),

  removeError: () => http.delete(TAG_URL, () => problem(500, 'INTERNAL_ERROR')),
}
