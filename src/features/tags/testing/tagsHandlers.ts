import { http, HttpResponse } from 'msw'
import type { components } from '@/shared/api/schema'

type Tag = components['schemas']['Tag']
type Problem = components['schemas']['Problem']

const TAGS_URL = '/api/tags'

function tag(id: number, name: string, color: Tag['color']): Tag {
  return { id: `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`, name, color }
}

// What the server answers while no entry has used any tag: all of them, by name.
export const CATALOG: readonly Tag[] = [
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

export function tagNamed(name: string): Tag {
  const found = CATALOG.find((candidate) => candidate.name === name)
  if (!found) throw new Error(`The catalog has no tag named ${name}`)
  return found
}

export function mostUsed(...names: string[]): Tag[] {
  const first = names.map(tagNamed)
  return [...first, ...CATALOG.filter((candidate) => !first.includes(candidate))]
}

export const tagsHandlers = {
  list: (tags: readonly Tag[] = CATALOG, onRequest?: () => void) =>
    http.get(TAGS_URL, () => {
      onRequest?.()
      const body: Tag[] = [...tags]
      return HttpResponse.json(body)
    }),

  listError: (onRequest?: () => void) =>
    http.get(TAGS_URL, () => {
      onRequest?.()
      const body: Problem = {
        type: 'about:blank',
        title: 'Error',
        status: 500,
        code: 'INTERNAL_ERROR',
      }
      return HttpResponse.json(body, {
        status: 500,
        headers: { 'Content-Type': 'application/problem+json' },
      })
    }),

  listPending: () => http.get(TAGS_URL, () => new Promise<Response>(() => undefined)),
}
