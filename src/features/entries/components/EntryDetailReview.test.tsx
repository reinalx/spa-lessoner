import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { EntryReviewSlot } from '../model/entryReviewSlot'
import { EntriesPage } from '../pages/EntriesPage'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { EntryDetailRoute } from './EntryDetailRoute'

const reviewed = entry({ explanation: 'Use «to be» for age.' })
const review = {
  level: 3,
  mastered: false,
  dueAt: '2026-12-20T00:00:00Z',
  masteredAt: null,
  correctAnswers: 3,
  wrongAnswers: 1,
}

const renderReview: EntryReviewSlot = (props) => (
  <p>
    {props.review === undefined
      ? 'Repaso cargando'
      : props.review
        ? `Repaso nivel ${props.review.level.toString()}`
        : 'Repaso nueva'}
  </p>
)

function renderDetail(path: string) {
  return renderRoutes(
    [
      {
        path: '/',
        element: <EntriesPage />,
        children: [
          {
            path: 'entradas/:id',
            element: (
              <EntryDetailRoute renderReview={renderReview} renderClass={() => <p>Clase</p>} />
            ),
          },
        ],
      },
    ],
    path,
  )
}

// Only the first request answers, so that what follows an edit is what the edit itself left.
function serveDetailOnce() {
  let requests = 0
  server.use(
    entriesHandlers.list([reviewed]),
    entriesHandlers.edited(reviewed),
    entriesHandlers.detail(() => ({ entry: reviewed, classSession: null, review })),
  )
  return () => {
    requests += 1
    if (requests === 1) server.use(entriesHandlers.detailPending())
  }
}

async function edit(field: string, value: string) {
  const freeze = serveDetailOnce()
  renderDetail(`/entradas/${reviewed.id}`)
  await screen.findByText('Repaso nivel 3')
  freeze()
  await userEvent.click(screen.getByRole('button', { name: 'Editar entrada' }))
  await userEvent.clear(screen.getByLabelText(new RegExp(field)))
  await userEvent.type(screen.getByLabelText(new RegExp(field)), value)
  await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))
  await screen.findByText('Cambios guardados')
}

describe('review in the entry detail', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('goes above the class', async () => {
    server.use(
      entriesHandlers.list([reviewed]),
      entriesHandlers.detail(() => ({ entry: reviewed, classSession: null, review })),
    )
    renderDetail(`/entradas/${reviewed.id}`)

    const block = await screen.findByText('Repaso nivel 3')
    expect(block.nextElementSibling).toHaveTextContent('Clase')
  })

  it('is loading, and not new, while only the entry of the list is there', async () => {
    server.use(entriesHandlers.list([reviewed]), entriesHandlers.detailPending())
    renderDetail('/')

    await userEvent.click(await screen.findByText('Use «to be» for age.'))

    expect(await screen.findByText('Repaso cargando')).toBeInTheDocument()
  })

  it('becomes new as soon as a sentence is changed', async () => {
    await edit('Cómo se dice', 'I am thirty.')

    expect(screen.getByText('Repaso nueva')).toBeInTheDocument()
  })

  it('stays as it was when only the explanation changes', async () => {
    await edit('Explicación', 'Age takes «to be».')

    expect(screen.getByText('Repaso nivel 3')).toBeInTheDocument()
  })
})
