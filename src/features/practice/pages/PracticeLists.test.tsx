import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { revealObserved } from '@/shared/test/intersectionObserver'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { originState } from '@/shared/ui'
import { entriesHandlers, EntriesPage, entry, EntryDetailRoute } from '@/features/entries'
import {
  PRACTICE_MASTERED_PATH,
  PRACTICE_PAST_TESTS_PATH,
  PRACTICE_PATH,
  PRACTICE_STRUGGLING_PATH,
} from '../paths'
import {
  pastTest,
  practiceEntry,
  practiceProgressHandlers,
} from '../testing/practiceProgressHandlers'
import { practiceHandlers } from '../testing/practiceHandlers'
import { PastTestsPage } from './PastTestsPage'
import { PracticeEntriesPage } from './PracticeEntriesPage'
import { PracticePage } from './PracticePage'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-16T12:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
})

function renderList(path: string, { fromTests = false } = {}) {
  const view = renderRoutes(
    [
      { path: PRACTICE_PATH, element: <p>Pantalla Tests</p> },
      { path: PRACTICE_PAST_TESTS_PATH, element: <PastTestsPage /> },
      { path: PRACTICE_STRUGGLING_PATH, element: <PracticeEntriesPage filter="STRUGGLING" /> },
      { path: PRACTICE_MASTERED_PATH, element: <PracticeEntriesPage filter="MASTERED" /> },
    ],
    fromTests ? PRACTICE_PATH : path,
  )
  if (fromTests) void view.router.navigate(path, { state: originState('fromTests') })
  return { ...view, user: userEvent.setup() }
}

const day = (month: number, date: number) =>
  `2026-${month.toString().padStart(2, '0')}-${date.toString().padStart(2, '0')}T10:00:00Z`

describe('PastTestsPage', () => {
  const tests = [
    ...Array.from({ length: 15 }, (_, i) => pastTest({ finishedAt: day(12, 16 - i) })),
    ...Array.from({ length: 10 }, (_, i) =>
      pastTest({ finishedAt: day(11, 28 - i), status: i < 2 ? 'ABANDONED' : 'COMPLETED' }),
    ),
  ]

  it('groups them by month with the totals of the server, a page at a time', async () => {
    const pages: (string | null)[] = []
    server.use(practiceProgressHandlers.tests(tests, (query) => pages.push(query.get('page'))))
    renderList(PRACTICE_PAST_TESTS_PATH)

    expect(await screen.findByText('25 repasos · 2 incompletos')).toBeInTheDocument()
    const november = screen.getByRole('region', { name: 'Noviembre 2026 · 10 repasos' })
    expect(within(november).getAllByRole('link')).toHaveLength(5)

    revealObserved()

    expect(await within(november).findAllByRole('link')).toHaveLength(5)
    await vi.waitFor(() => {
      expect(within(november).getAllByRole('link')).toHaveLength(10)
    })
    expect(screen.getAllByRole('region')).toHaveLength(2)
    expect(pages).toEqual(['0', '1'])
  })

  it('speaks in singular and does not mention incomplete ones when there is none', async () => {
    server.use(practiceProgressHandlers.tests([pastTest()]))
    renderList(PRACTICE_PAST_TESTS_PATH)

    expect(await screen.findByText('1 repaso')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Diciembre 2026 · 1 repaso' })).toBeInTheDocument()
  })

  it('announces that it is loading', async () => {
    server.use(http.get('/api/practice/tests', () => delay('infinite')))
    renderList(PRACTICE_PAST_TESTS_PATH)

    expect(await screen.findByRole('status', { name: 'Cargando repasos' })).toBeInTheDocument()
  })

  it('retries the first page', async () => {
    server.use(practiceProgressHandlers.testsError())
    const { user } = renderList(PRACTICE_PAST_TESTS_PATH)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar tus repasos.',
    )

    server.use(practiceProgressHandlers.tests(tests))
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('25 repasos · 2 incompletos')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps what was loaded when a later page fails, and retries it', async () => {
    server.use(practiceProgressHandlers.tests(tests))
    const { user } = renderList(PRACTICE_PAST_TESTS_PATH)
    await screen.findByText('25 repasos · 2 incompletos')

    server.use(practiceProgressHandlers.testsError())
    revealObserved()
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /preguntas/ })).toHaveLength(20)

    server.use(practiceProgressHandlers.tests(tests))
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    await vi.waitFor(() => {
      expect(screen.getAllByRole('link', { name: /preguntas/ })).toHaveLength(25)
    })
  })

  it('goes back to Tests with history when it was opened from there', async () => {
    server.use(practiceProgressHandlers.tests(tests))
    const { user, router } = renderList(PRACTICE_PAST_TESTS_PATH, { fromTests: true })

    await user.click(await screen.findByRole('link', { name: 'Volver a Tests' }))

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
    expect(router.state.historyAction).toBe('POP')
  })

  it('replaces itself with Tests when it was opened by its address', async () => {
    server.use(practiceProgressHandlers.tests(tests))
    const { user, router } = renderList(PRACTICE_PAST_TESTS_PATH)

    await user.click(await screen.findByRole('link', { name: 'Volver a Tests' }))

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('has the «Tests» link and the title on desktop', async () => {
    setViewport('desktop')
    server.use(practiceProgressHandlers.tests(tests))
    renderList(PRACTICE_PAST_TESTS_PATH)

    expect(await screen.findByRole('link', { name: 'Tests' })).toHaveAttribute(
      'href',
      PRACTICE_PATH,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Repasos anteriores' })).toBeVisible()
  })
})

describe('entry detail opened from a list', () => {
  const [first, second] = [entry({ explanation: 'First one.' }), entry({ explanation: 'Second.' })]

  function serve() {
    server.use(
      practiceProgressHandlers.entries('STRUGGLING', [practiceEntry({ entryId: first.id })]),
      entriesHandlers.list([first, second]),
      entriesHandlers.detail((id) => ({
        entry: id === first.id ? first : second,
        classSession: null,
        review: null,
      })),
    )
  }

  async function open() {
    serve()
    const view = renderRoutes(
      [
        {
          path: '/',
          element: <EntriesPage />,
          children: [{ path: 'entradas/:id', element: <EntryDetailRoute /> }],
        },
        { path: PRACTICE_STRUGGLING_PATH, element: <PracticeEntriesPage filter="STRUGGLING" /> },
      ],
      PRACTICE_STRUGGLING_PATH,
    )
    const user = userEvent.setup()
    await user.click(await screen.findByRole('link', { name: /Nivel 1/ }))
    await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    return { ...view, user }
  }

  it.each(['✕', 'Esc'])('goes back to the list with %s', async (way) => {
    setViewport('desktop')
    const { router, user } = await open()

    if (way === 'Esc') await user.keyboard('{Escape}')
    else await user.click(screen.getByRole('button', { name: 'Cerrar (Esc)' }))

    expect(router.state.location.pathname).toBe(PRACTICE_STRUGGLING_PATH)
  })

  it('still goes back to the list after moving to the next entry', async () => {
    setViewport('desktop')
    const { router, user } = await open()
    await vi.waitFor(() => {
      expect(screen.getByRole('button', { name: 'Entrada siguiente (→)' })).toBeEnabled()
    })

    await user.keyboard('{ArrowRight}')
    await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    expect(router.state.location.pathname).toBe(`/entradas/${second.id}`)
    await user.keyboard('{Escape}')

    expect(router.state.location.pathname).toBe(PRACTICE_STRUGGLING_PATH)
  })
})

describe('entry detail opened from Tests', () => {
  it('goes back to Tests', async () => {
    setViewport('desktop')
    const reviewed = entry()
    server.use(
      practiceHandlers.summary(),
      practiceProgressHandlers.progress({
        strugglingEntries: 1,
        topStruggling: [practiceEntry({ entryId: reviewed.id })],
      }),
      entriesHandlers.list([reviewed]),
      entriesHandlers.detail({ entry: reviewed, classSession: null, review: null }),
    )
    const { router } = renderRoutes(
      [
        {
          path: '/',
          element: <EntriesPage />,
          children: [{ path: 'entradas/:id', element: <EntryDetailRoute /> }],
        },
        { path: PRACTICE_PATH, element: <PracticePage /> },
      ],
      PRACTICE_PATH,
    )
    const user = userEvent.setup()

    await user.click(await screen.findByRole('link', { name: /Nivel 1/ }))
    await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    await user.keyboard('{Escape}')

    expect(router.state.location.pathname).toBe(PRACTICE_PATH)
  })
})

describe('PracticeEntriesPage', () => {
  it('lists the entries that resist, with its note', async () => {
    server.use(practiceProgressHandlers.entries('STRUGGLING', [practiceEntry()]))
    renderList(PRACTICE_STRUGGLING_PATH)

    const list = await screen.findByRole('list', { name: 'Entradas que se te resisten' })
    expect(within(list).getByRole('link')).toHaveTextContent('Nivel 1')
    expect(screen.getByText('1 entrada')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Las que has fallado dos veces o más. Cuando una llega al nivel 4, sale de aquí.',
      ),
    ).toBeInTheDocument()
  })

  it('says when each mastered entry was mastered and when it comes back', async () => {
    server.use(
      practiceProgressHandlers.entries('MASTERED', [
        practiceEntry(
          {},
          { mastered: true, masteredAt: day(12, 16), dueAt: '2027-02-14T10:00:00Z' },
        ),
        practiceEntry({}, { mastered: true, masteredAt: day(10, 16), dueAt: day(12, 15) }),
      ]),
    )
    renderList(PRACTICE_MASTERED_PATH)

    expect(await screen.findByText('Dominada el 16 dic · Vuelve el 14 feb')).toBeInTheDocument()
    expect(screen.getByText('Dominada el 16 oct · Vuelve hoy')).toBeInTheDocument()
    expect(screen.getByText('2 entradas')).toBeInTheDocument()
    expect(screen.getByText(/Si fallas una, vuelve al nivel 1\./)).toBeInTheDocument()
  })

  it('names the entries when they cannot be loaded', async () => {
    server.use(practiceProgressHandlers.entriesError())
    renderList(PRACTICE_MASTERED_PATH)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar tus entradas.',
    )
  })

  it('leads to Tests when nothing is left in it', async () => {
    server.use(practiceProgressHandlers.entries('STRUGGLING', []))
    const { router } = renderList(PRACTICE_STRUGGLING_PATH)

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(PRACTICE_PATH)
  })
})
