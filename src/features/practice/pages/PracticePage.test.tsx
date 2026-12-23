import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import {
  IN_PROGRESS,
  NORMAL,
  NO_ENTRIES,
  practiceHandlers,
  practiceSummary,
  UP_TO_DATE,
} from '../testing/practiceHandlers'
import {
  pastTest,
  practiceEntry,
  practiceProgress,
  practiceProgressHandlers,
} from '../testing/practiceProgressHandlers'
import {
  PRACTICE_MASTERED_PATH,
  PRACTICE_PAST_TESTS_PATH,
  PRACTICE_STRUGGLING_PATH,
  PRACTICE_TEST_PATH,
} from '../paths'
import { PracticePage } from './PracticePage'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T10:00:00Z') })
  server.use(practiceProgressHandlers.progress())
})

afterEach(() => {
  vi.useRealTimers()
})

const FULL = practiceProgress({
  newEntries: 6,
  levels: [8, 11, 7, 5, 0].map((entries, index) => ({ level: index + 1, entries })),
  masteredEntries: 9,
  results: {
    completedTests: 12,
    scorePercentage: 77,
    tests: [
      pastTest({ finishedAt: '2026-11-04T10:00:00Z', scorePercentage: 60 }),
      pastTest({ finishedAt: '2026-12-16T10:00:00Z', scorePercentage: 85 }),
    ],
  },
  strugglingEntries: 7,
  topStruggling: [practiceEntry({ entryId: 'entry-1' }, { wrongAnswers: 5 })],
  finishedTests: 14,
  lastTests: [
    pastTest({ id: 'last', finishedAt: '2026-12-16T10:00:00Z' }),
    pastTest({
      finishedAt: '2026-12-12T10:00:00Z',
      status: 'ABANDONED',
      answered: 7,
      scorePercentage: 57,
      elapsedMs: 120_000,
    }),
  ],
})

function renderPage() {
  const view = renderRoutes(
    [
      {
        path: '/tests',
        element: <PracticePage emptyAction={<button>Registrar un error</button>} />,
      },
      { path: PRACTICE_TEST_PATH, element: <p>Repaso</p> },
    ],
    '/tests',
  )
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) }) }
}

const card = () => screen.findByRole('region', { name: /para repasar|respondidas/ })

describe('PracticePage', () => {
  it('highlights the card when it is time to review', async () => {
    server.use(practiceHandlers.summary())
    renderPage()

    const review = await card()
    expect(within(review).getByText('Te toca repasar')).toBeInTheDocument()
    expect(within(review).getByText('Llevas 2 clases sin repasar')).toBeInTheDocument()
    expect(within(review).getByRole('heading', { name: '18 para repasar' })).toBeInTheDocument()
    expect(within(review).getByText('6')).toBeInTheDocument()
    expect(within(review).getByText(/nuevas/)).toBeInTheDocument()
    expect(within(review).getByText('12')).toBeInTheDocument()
    expect(within(review).getByText(/para recordar/)).toBeInTheDocument()
    expect(within(review).getByText('Hasta 20 preguntas')).toBeInTheDocument()
    expect(within(review).getByRole('link', { name: 'Empezar repaso' })).toHaveAttribute(
      'href',
      PRACTICE_TEST_PATH,
    )
  })

  it('shows a neutral card without the reminder', async () => {
    server.use(practiceHandlers.summary(NORMAL))
    renderPage()

    const review = await card()
    expect(within(review).getByText('Para hoy')).toBeInTheDocument()
    expect(within(review).getByText('Repasa cuando te venga bien')).toBeInTheDocument()
    expect(within(review).queryByText('Te toca repasar')).not.toBeInTheDocument()
  })

  it('shows the total when there are more than 20', async () => {
    server.use(practiceHandlers.summary({ ...NORMAL, dueEntries: 45 }))
    renderPage()

    expect(
      within(await card()).getByRole('heading', { name: '45 para repasar' }),
    ).toBeInTheDocument()
  })

  it('has a single segment and legend when everything is new', async () => {
    server.use(
      practiceHandlers.summary({ ...NORMAL, dueEntries: 4, newEntries: 4, recallEntries: 0 }),
    )
    renderPage()

    const review = await card()
    expect(within(review).getByText(/nuevas/)).toBeInTheDocument()
    expect(within(review).queryByText(/para recordar/)).not.toBeInTheDocument()
  })

  it('opens the review from «Empezar repaso»', async () => {
    server.use(practiceHandlers.summary())
    const { user } = renderPage()

    await user.click(await screen.findByRole('link', { name: 'Empezar repaso' }))

    expect(await screen.findByText('Repaso')).toBeInTheDocument()
  })

  it('shows the review in progress instead of offering another one', async () => {
    server.use(practiceHandlers.summary({ ...IN_PROGRESS, reminder: true }))
    renderPage()

    const review = await card()
    expect(within(review).getByText('Repaso a medias')).toBeInTheDocument()
    expect(within(review).getByText('Sigue donde lo dejaste')).toBeInTheDocument()
    expect(within(review).getByRole('heading', { name: '7 de 20 respondidas' })).toBeInTheDocument()
    expect(
      within(review).getByRole('progressbar', { name: 'Progreso del repaso' }),
    ).toHaveAttribute('aria-valuenow', '7')
    expect(
      within(review).getByText('Lo que has respondido ya cuenta. Te quedan 13.'),
    ).toBeInTheDocument()
    expect(within(review).getByText('Puedes abandonarlo desde dentro')).toBeInTheDocument()
    expect(within(review).getByRole('link', { name: 'Continuar repaso' })).toHaveAttribute(
      'href',
      PRACTICE_TEST_PATH,
    )
    expect(screen.queryByRole('link', { name: 'Empezar repaso' })).not.toBeInTheDocument()
  })

  it('marks 7 of the 20 segments of the review in progress', async () => {
    server.use(practiceHandlers.summary(IN_PROGRESS))
    renderPage()

    const segments = [...(await screen.findByRole('progressbar')).children]
    const marked = segments.filter((segment) => segment.className === segments[0]?.className)
    expect(segments).toHaveLength(20)
    expect(marked).toHaveLength(7)
    expect(segments.slice(0, 7)).toEqual(marked)
  })

  it('tells when everything is done and when the next review is', async () => {
    server.use(practiceHandlers.summary(UP_TO_DATE))
    renderPage()

    expect(await screen.findByRole('heading', { name: 'Estás al día' })).toBeInTheDocument()
    expect(
      screen.getByText('Nada pendiente por hoy. Lo practicado vuelve cuando toca.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/Siguiente repaso:/)).toHaveTextContent(
      'Siguiente repaso: jueves 17, con 5',
    )
    expect(screen.queryByRole('link', { name: /repaso$/ })).not.toBeInTheDocument()
  })

  it('writes the month when the next review is more than a week away', async () => {
    server.use(
      practiceHandlers.summary({ ...UP_TO_DATE, nextReview: { date: '2027-01-18', entries: 2 } }),
    )
    renderPage()

    expect(await screen.findByText(/Siguiente repaso:/)).toHaveTextContent(
      'Siguiente repaso: lunes 18 de enero, con 2',
    )
  })

  it('only invites to register the first error without entries', async () => {
    server.use(practiceHandlers.summary(NO_ENTRIES))
    renderPage()

    expect(
      await screen.findByRole('heading', { name: 'Aún no hay nada que repasar' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrar un error' })).toBeInTheDocument()
    expect(screen.queryByText('Repasos anteriores')).not.toBeInTheDocument()
    expect(screen.queryByText('Tus niveles')).not.toBeInTheDocument()
    expect(screen.queryByText(/dominadas/)).not.toBeInTheDocument()
  })

  it('shows the card and the four sections in the order of the design', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    renderPage()

    await screen.findByRole('region', { name: 'Se te resisten' })
    expect(screen.getAllByRole('heading', { level: 2 }).map((title) => title.textContent)).toEqual([
      '18 para repasar',
      'Tus niveles',
      'Tus resultados',
      'Se te resisten',
      'Repasos anteriores',
    ])
  })

  it('shows how many entries are at each level and links the mastered ones', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    renderPage()

    const levels = await screen.findByRole('region', { name: 'Tus niveles' })
    expect(
      within(levels)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['6Nuevashoy', '8N11 día', '11N23 días', '7N37 días', '5N414 días', '0N530 días'])
    const mastered = within(levels).getByRole('link', { name: /9 dominadas/ })
    expect(mastered).toHaveAttribute('href', PRACTICE_MASTERED_PATH)
    expect(mastered).toHaveTextContent('Vuelven a los 60 días para comprobarlas')
  })

  it('says how to master an entry instead of linking an empty list', async () => {
    server.use(practiceHandlers.summary())
    renderPage()

    const levels = await screen.findByRole('region', { name: 'Tus niveles' })
    expect(within(levels).getByText('Se dominan al acertarlas en el nivel 5')).toBeInTheDocument()
    expect(within(levels).queryByRole('link')).not.toBeInTheDocument()
  })

  it('speaks in singular of a single mastered entry', async () => {
    server.use(
      practiceHandlers.summary(),
      practiceProgressHandlers.progress({ masteredEntries: 1 }),
    )
    renderPage()

    expect(await screen.findByRole('link', { name: /1 dominada/ })).toHaveTextContent(
      'Vuelve a los 60 días para comprobarla',
    )
  })

  it('shows the average and the percentages of the last complete reviews', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    renderPage()

    const results = await screen.findByRole('region', { name: 'Tus resultados' })
    expect(within(results).getByText('12 repasos completos')).toBeInTheDocument()
    expect(within(results).getByText('Últimos 2 repasos completos')).toBeInTheDocument()
    expect(within(results).getByRole('img')).toHaveAccessibleName(
      'Porcentaje de aciertos de tus últimos 2 repasos, del más antiguo al más reciente: 60, 85',
    )
    expect(within(results).getByText('4 nov')).toBeInTheDocument()
    expect(within(results).getByText('16 dic · 85%')).toBeInTheDocument()
  })

  it('lists the entries that resist, with the way to all of them', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    renderPage()

    const struggling = await screen.findByRole('region', { name: 'Se te resisten' })
    expect(within(struggling).getByRole('link', { name: /Nivel 1.*5 fallos/ })).toHaveAttribute(
      'href',
      '/entradas/entry-1',
    )
    expect(within(struggling).getByRole('link', { name: 'Ver las 7' })).toHaveAttribute(
      'href',
      PRACTICE_STRUGGLING_PATH,
    )
  })

  it('links the last reviews to their results, marking the incomplete one', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    renderPage()

    const past = await screen.findByRole('region', { name: 'Repasos anteriores' })
    expect(within(past).getByRole('link', { name: /Incompleto/ })).toHaveTextContent(
      '57%Sáb 12 dicIncompleto7 de 20 preguntas · 2 min',
    )
    expect(within(past).getByRole('link', { name: /Mié 16 dic/ })).toHaveAttribute(
      'href',
      '/tests/repaso/last/resultado',
    )
    expect(within(past).getByRole('link', { name: 'Ver los 14' })).toHaveAttribute(
      'href',
      PRACTICE_PAST_TESTS_PATH,
    )
  })

  it('hides the sections without anything to show and keeps the empty past reviews', async () => {
    server.use(practiceHandlers.summary())
    renderPage()

    expect(await screen.findByText('Aún no has terminado ningún repaso')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Tus resultados' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Se te resisten' })).not.toBeInTheDocument()
  })

  it('keeps the review card usable when the progress fails, and retries it', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progressError())
    const { user } = renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar tus repasos.',
    )
    expect(screen.getByRole('link', { name: 'Empezar repaso' })).toBeInTheDocument()

    server.use(practiceProgressHandlers.progress(FULL))
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('region', { name: 'Tus niveles' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('keeps the sections on screen while refreshing, so they do not enter again', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    const { queryClient } = renderPage()
    const levels = await screen.findByRole('region', { name: 'Tus niveles' })

    server.use(practiceProgressHandlers.progress({ ...FULL, masteredEntries: 10 }))
    await queryClient.invalidateQueries({ queryKey: ['practice', 'progress'] })

    expect(await within(levels).findByRole('link', { name: /10 dominadas/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Tus niveles' })).toBe(levels)
  })

  it.each([
    ['a review in progress', IN_PROGRESS],
    ['nothing left for today', UP_TO_DATE],
  ])('shows the sections with %s', async (_, summary) => {
    server.use(practiceHandlers.summary(summary), practiceProgressHandlers.progress(FULL))
    renderPage()

    expect(await screen.findByRole('region', { name: 'Tus niveles' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Repasos anteriores' })).toBeInTheDocument()
  })

  it('draws a bar for each of the last ten reviews and no row to see three entries', async () => {
    server.use(
      practiceHandlers.summary(),
      practiceProgressHandlers.progress({
        ...FULL,
        results: {
          completedTests: 12,
          scorePercentage: 77,
          tests: Array.from({ length: 10 }, () => pastTest()),
        },
        strugglingEntries: 3,
        topStruggling: [practiceEntry(), practiceEntry(), practiceEntry()],
      }),
    )
    renderPage()

    const results = await screen.findByRole('region', { name: 'Tus resultados' })
    expect(within(results).getByRole('img').children).toHaveLength(10)
    expect(screen.queryByRole('link', { name: /Ver las/ })).not.toBeInTheDocument()
  })

  it('asks for the progress again when an entry changes', async () => {
    server.use(practiceHandlers.summary(), practiceProgressHandlers.progress(FULL))
    const { queryClient } = renderPage()
    await screen.findByRole('region', { name: 'Se te resisten' })

    server.use(practiceProgressHandlers.progress())
    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await vi.waitFor(() => {
      expect(screen.queryByRole('region', { name: 'Se te resisten' })).not.toBeInTheDocument()
    })
  })

  it('uses the long level names on desktop', async () => {
    setViewport('desktop')
    server.use(practiceHandlers.summary())
    renderPage()

    await screen.findByRole('region', { name: 'Tus niveles' })
    expect(screen.getByRole('heading', { level: 1, name: 'Tests' })).toBeInTheDocument()
    expect(screen.getByText('Nivel 1')).toBeInTheDocument()
  })

  it('shows only the grey card while loading', async () => {
    server.use(http.get('/api/practice/summary', () => delay('infinite')))
    renderPage()

    expect(await screen.findByLabelText('Cargando tus repasos')).toHaveAttribute(
      'aria-busy',
      'true',
    )
    expect(screen.queryByText(/Empezar repaso/)).not.toBeInTheDocument()
    expect(screen.queryByText('Repasos anteriores')).not.toBeInTheDocument()
  })

  it('shows the failure and recovers when retrying', async () => {
    server.use(practiceHandlers.serverError())
    const { user } = renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar tus repasos',
    )
    expect(
      screen.getByText('Comprueba la conexión. Hasta entonces no se puede empezar un repaso.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Empezar repaso' })).not.toBeInTheDocument()

    server.use(practiceHandlers.summary(practiceSummary()))
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('link', { name: 'Empezar repaso' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('asks for the summary again when coming back', async () => {
    const requests: unknown[] = []
    server.use(practiceHandlers.summary({}, (query) => requests.push(query)))
    const { router, user } = renderPage()
    await user.click(await screen.findByRole('link', { name: 'Empezar repaso' }))
    await screen.findByText('Repaso')

    await router.navigate('/tests')

    await screen.findByRole('link', { name: 'Empezar repaso' })
    expect(requests.length).toBeGreaterThanOrEqual(2)
  })
})
