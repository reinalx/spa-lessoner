import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { entry, type Entry } from '@/features/entries'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setReducedMotion } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { ClassSessionPage } from '../pages/ClassSessionPage'
import { classSessionPath } from '../paths'
import {
  classSession,
  classSessionEntries,
  classSessionHandlers,
  classSessionSummary,
} from '../testing/classSessionHandlers'

const at = (hours: number, minutes: number) => new Date(2026, 9, 13, hours, minutes).toISOString()

const finished = classSession({ startedAt: at(18, 0), endedAt: at(19, 5) })

const complete = entry({
  classSessionId: finished.id,
  originalText: 'She go home.',
  correctedText: 'She goes home.',
  explanation: 'Third person',
  tags: [tagNamed('Gramática')],
  pending: false,
  occurredAt: at(18, 10),
})
const first = entry({
  classSessionId: finished.id,
  originalText: 'We arrived to Madrid at night.',
  correctedText: 'We arrived in Madrid at night.',
  occurredAt: at(18, 35),
})
const second = entry({
  classSessionId: finished.id,
  originalText: 'I have 30 years.',
  correctedText: 'I am 30 years old.',
  explanation: 'Age goes with to be',
  occurredAt: at(18, 43),
})

interface Edit {
  id: string
  body: { explanation?: string; tagIds?: string[] }
}

function serveAClass({ onEdit }: { onEdit?: (edit: Edit) => Response | undefined } = {}) {
  let list: Entry[] = [second, complete, first]
  const edits: Edit[] = []
  server.use(
    classSessionHandlers.summary(finished.id, () =>
      classSessionSummary({
        session: finished,
        entryCount: list.length,
        errorCount: list.length,
        pendingCount: list.filter(({ pending }) => pending).length,
      }),
    ),
    classSessionHandlers.entries(finished.id, () => classSessionEntries(list)),
    tagsHandlers.list(),
    http.patch('/api/entries/:id', async ({ request, params }) => {
      const edit = { id: String(params.id), body: (await request.json()) as Edit['body'] }
      edits.push(edit)
      const answer = onEdit?.(edit)
      if (answer) return answer
      const tags = edit.body.tagIds
        ? [tagNamed('Gramática'), tagNamed('Artículos')].filter(({ id }) =>
            edit.body.tagIds?.includes(id),
          )
        : undefined
      list = list.map((item) => {
        if (item.id !== edit.id) return item
        const explanation = edit.body.explanation ?? item.explanation
        const nextTags = tags ?? item.tags
        return { ...item, explanation, tags: nextTags, pending: !explanation || !nextTags.length }
      })
      return HttpResponse.json(list.find(({ id }) => id === edit.id))
    }),
  )
  return edits
}

async function openTheFlow() {
  const person = userEvent.setup()
  renderRoutes(
    [{ path: '/clases/:id', element: <ClassSessionPage /> }],
    classSessionPath(finished.id),
  )
  await person.click(await screen.findByRole('button', { name: 'Completarlas ahora' }))
  const sheet = await screen.findByRole('dialog', { name: 'Completar pendientes' })
  return { person, sheet }
}

const MISSING_EXPLANATION = 'Escribe la explicación para completar la entrada.'
const MISSING_TAGS = 'Elige al menos una etiqueta para completar la entrada.'

const progress = (sheet: HTMLElement) =>
  within(sheet).getByRole('progressbar', { name: 'Pendientes recorridas' })

async function completeStep(person: ReturnType<typeof userEvent.setup>, sheet: HTMLElement) {
  await person.click(await within(sheet).findByRole('button', { name: 'Gramática' }))
}

beforeEach(() => {
  vi.useRealTimers()
})

describe('CompletePendingSheet', () => {
  it('starts with the oldest pending entry, read only, with its explanation and tags', async () => {
    serveAClass()

    const { sheet } = await openTheFlow()

    expect(within(sheet).getByText('1 de 2')).toBeInTheDocument()
    expect(progress(sheet)).toHaveAttribute('aria-valuenow', '0')
    expect(progress(sheet)).toHaveAttribute('aria-valuemax', '2')
    expect(within(sheet).getByText('18:35')).toBeInTheDocument()
    expect(within(sheet).getByText('We arrived to Madrid at night.')).toHaveProperty(
      'tagName',
      'DEL',
    )
    expect(within(sheet).getByText('in')).toHaveProperty('tagName', 'MARK')
    expect(within(sheet).queryByLabelText('Lo que dije')).not.toBeInTheDocument()
    expect(within(sheet).getByLabelText(/Explicación/)).toHaveValue('')
    expect(within(sheet).getByRole('group', { name: 'Etiquetas' })).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Guardar y siguiente' })).toBeInTheDocument()
  })

  it('shows the values the next entry already has', async () => {
    serveAClass()
    const { person, sheet } = await openTheFlow()

    await person.click(within(sheet).getByRole('button', { name: 'Saltar' }))

    expect(within(sheet).getByText('2 de 2')).toBeInTheDocument()
    expect(within(sheet).getByLabelText(/Explicación/)).toHaveValue('Age goes with to be')
    expect(within(sheet).getByRole('button', { name: 'Guardar y terminar' })).toBeInTheDocument()
    expect(progress(sheet)).toHaveAttribute('aria-valuenow', '1')
  })

  it('saves only what changes and goes to the next entry', async () => {
    const edits = serveAClass()
    const { person, sheet } = await openTheFlow()

    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')
    await completeStep(person, sheet)
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await within(sheet).findByText('2 de 2')).toBeInTheDocument()
    expect(edits).toEqual([
      {
        id: first.id,
        body: { explanation: 'Arrive in a city', tagIds: [tagNamed('Gramática').id] },
      },
    ])
  })

  it('does not move on, and sends nothing, while nothing is filled in', async () => {
    const edits = serveAClass()
    const { person, sheet } = await openTheFlow()

    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await within(sheet).findByText(MISSING_EXPLANATION)).toBeInTheDocument()
    expect(within(sheet).getByText(MISSING_TAGS)).toBeInTheDocument()
    expect(within(sheet).getByText('1 de 2')).toBeInTheDocument()
    expect(edits).toEqual([])
  })

  it('saves the explanation but stays on the entry until it has a tag too', async () => {
    const edits = serveAClass()
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')

    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await within(sheet).findByText(MISSING_TAGS)).toBeInTheDocument()
    expect(within(sheet).queryByText(MISSING_EXPLANATION)).not.toBeInTheDocument()
    expect(within(sheet).getByText('1 de 2')).toBeInTheDocument()
    expect(edits).toHaveLength(1)

    await completeStep(person, sheet)
    expect(within(sheet).queryByText(MISSING_TAGS)).not.toBeInTheDocument()
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await within(sheet).findByText('2 de 2')).toBeInTheDocument()
  })

  it('skips an entry without saving it, and it stays pending', async () => {
    const edits = serveAClass()
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Not saved')

    await person.click(within(sheet).getByRole('button', { name: 'Saltar' }))
    await person.click(within(sheet).getByRole('button', { name: 'Saltar' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Completar pendientes' })).not.toBeInTheDocument()
    })
    expect(edits).toEqual([])
    expect(screen.getByText('2 entradas pendientes')).toBeInTheDocument()
  })

  it('goes back to the summary with everything completed, without showing the card again', async () => {
    serveAClass()
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')
    await completeStep(person, sheet)
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))
    await within(sheet).findByText('2 de 2')

    await person.click(within(sheet).getByRole('button', { name: 'Gramática' }))
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y terminar' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Completar pendientes' })).not.toBeInTheDocument()
    })
    expect(screen.getByText('Todo completado: no queda ninguna pendiente.')).toBeInTheDocument()
    expect(screen.queryByText(/entradas? pendientes?/)).not.toBeInTheDocument()
  })

  it('goes back to the summary with what is still pending when it is closed halfway', async () => {
    serveAClass()
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')
    await completeStep(person, sheet)
    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))
    await within(sheet).findByText('2 de 2')

    await person.click(within(sheet).getByRole('button', { name: 'Cerrar y volver al resumen' }))

    expect(screen.queryByRole('dialog', { name: 'Completar pendientes' })).not.toBeInTheDocument()
    expect(await screen.findByText('1 entrada pendiente')).toBeInTheDocument()
  })

  it('keeps what was written and offers to retry when there is no connection', async () => {
    serveAClass({ onEdit: () => HttpResponse.error() })
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')

    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await within(sheet).findByRole('alert')).toHaveTextContent('Sin conexión')
    expect(within(sheet).getByText('1 de 2')).toBeInTheDocument()
    expect(within(sheet).getByLabelText(/Explicación/)).toHaveValue('Arrive in a city')
    expect(within(sheet).getByRole('button', { name: 'Reintentar' })).toBeEnabled()
  })

  it('says that an entry no longer exists and goes to the next one', async () => {
    serveAClass({
      onEdit: () =>
        HttpResponse.json(
          { type: 'about:blank', title: 'Not Found', status: 404, code: 'ENTRY_NOT_FOUND' },
          { status: 404, headers: { 'Content-Type': 'application/problem+json' } },
        ),
    })
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')

    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))

    expect(await screen.findByText('Esta entrada ya no existe.')).toBeInTheDocument()
    expect(within(sheet).getByText('2 de 2')).toBeInTheDocument()
  })

  it('does not close while it is saving', async () => {
    serveAClass()
    server.use(http.patch('/api/entries/:id', () => delay('infinite')))
    const { person, sheet } = await openTheFlow()
    await person.type(within(sheet).getByLabelText(/Explicación/), 'Arrive in a city')

    await person.click(within(sheet).getByRole('button', { name: 'Guardar y siguiente' }))
    await within(sheet).findByRole('button', { name: 'Guardando…' })
    await person.click(within(sheet).getByRole('button', { name: 'Cerrar y volver al resumen' }))

    expect(screen.getByRole('dialog', { name: 'Completar pendientes' })).toBeInTheDocument()
    expect(within(sheet).getByRole('button', { name: 'Saltar' })).toBeDisabled()
  })
})

describe('closing with motion', () => {
  it('lets the sheet slide out back to the summary', async () => {
    setReducedMotion(false)
    serveAClass()
    const { person, sheet } = await openTheFlow()

    await person.click(within(sheet).getByRole('button', { name: 'Cerrar y volver al resumen' }))

    expect(sheet).toHaveAttribute('data-closing')
    await waitFor(() => {
      expect(sheet).not.toBeInTheDocument()
    })
  })
})
