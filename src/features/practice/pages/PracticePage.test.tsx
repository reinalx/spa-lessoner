import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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
import { PRACTICE_TEST_PATH } from '../paths'
import { PracticePage } from './PracticePage'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-15T10:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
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
    expect(screen.queryByText(/dominadas/)).not.toBeInTheDocument()
  })

  it('shows the mastered entries, the ladder and the empty past reviews under the card', async () => {
    server.use(practiceHandlers.summary())
    renderPage()

    await card()
    expect(screen.getByRole('heading', { name: '9 dominadas' })).toBeInTheDocument()
    expect(screen.getByText('Vuelven a los 60 días para comprobarlas')).toBeInTheDocument()
    const ladder = screen.getByRole('list', { name: 'Cuándo vuelve cada entrada según su nivel' })
    expect(
      within(ladder)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['N11 día', 'N23 días', 'N37 días', 'N414 días', 'N530 días', 'Dominada60 días'])
    expect(screen.getByRole('heading', { name: 'Repasos anteriores' })).toBeInTheDocument()
    expect(screen.getByText('Aún no has terminado ningún repaso')).toBeInTheDocument()
  })

  it('speaks in singular of a single mastered entry', async () => {
    server.use(practiceHandlers.summary(practiceSummary({ masteredEntries: 1 })))
    renderPage()

    await card()
    expect(screen.getByRole('heading', { name: '1 dominada' })).toBeInTheDocument()
    expect(screen.getByText('Vuelve a los 60 días para comprobarla')).toBeInTheDocument()
  })

  it('uses the long level names on desktop', async () => {
    setViewport('desktop')
    server.use(practiceHandlers.summary())
    renderPage()

    await card()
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
