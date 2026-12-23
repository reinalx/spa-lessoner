import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { setReducedMotion, setViewport } from '@/shared/test/matchMedia'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { PRACTICE_TEST_PATH, practiceTestResultPath } from '../paths'
import { IN_PROGRESS, practiceHandlers } from '../testing/practiceHandlers'
import {
  practiceAnswer,
  practiceResult,
  practiceResultHandlers,
} from '../testing/practiceResultHandlers'
import { TEST_ID } from '../testing/practiceTestHandlers'
import { PracticeResultPage } from './PracticeResultPage'

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date('2026-12-16T12:00:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

const PATH = practiceTestResultPath(TEST_ID)

function open({ justFinished = false, queryClient = createTestQueryClient() } = {}) {
  const view = renderRoutes(
    [
      { path: '/tests', element: <p>Pantalla Tests</p> },
      { path: PRACTICE_TEST_PATH, element: <p>Preparando</p> },
      {
        path: `${PRACTICE_TEST_PATH}/:testId/resultado`,
        element: (
          <StrictMode>
            <PracticeResultPage />
          </StrictMode>
        ),
      },
      { path: '/entradas/:id', element: <p>Detalle</p> },
    ],
    { pathname: PATH, state: justFinished ? { justFinished } : null },
    { queryClient },
  )
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) }) }
}

function serve(result = practiceResult(), summary = {}) {
  server.use(practiceResultHandlers.result(result), practiceHandlers.summary(summary))
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const title = (name: string) => screen.findByRole('heading', { level: 1, name })
const pieces = () => document.querySelectorAll('[data-confetti]')
const segments = () => screen.getByTestId('result-bar').querySelectorAll('[data-segment]')
const card = () => screen.getByRole('heading', { level: 1 }).closest('section')

async function wait(milliseconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(milliseconds))
}

const PERFECT = practiceResult({ right: 20, hinted: 0, failed: 0 })

describe('score', () => {
  it('shows the score, the message, the bar, the legend and the day', async () => {
    serve()
    open()

    await title('¡Muy bien!')
    expect(screen.getByRole('img', { name: '85 % de aciertos' })).toBeInTheDocument()
    expect(screen.getByText('Has acertado 17 de 20.')).toBeInTheDocument()
    expect(screen.getByText('Repaso · miércoles 16')).toBeInTheDocument()
    expect(segments()).toHaveLength(20)
    for (const text of ['15 bien', '2 con pista', '3 fallos', '6 min']) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
    expect(screen.queryByText(/Incompleto/)).not.toBeInTheDocument()
  })

  it('tells that an abandoned review is incomplete', async () => {
    serve(practiceResult({ right: 5, hinted: 0, failed: 2, status: 'ABANDONED', questions: 20 }))
    open()

    await title('Vas por buen camino')
    expect(screen.getByText('Incompleto · respondiste 7 de 20')).toBeInTheDocument()
    expect(
      [...segments()].filter((segment) => segment.getAttribute('data-segment') === 'UNANSWERED'),
    ).toHaveLength(13)
  })

  it('puts the focus on the title, so an Intro coming from the review starts nothing', async () => {
    serve()
    const { user, router } = open()

    const heading = await title('¡Muy bien!')
    await screen.findByRole('button', { name: 'Empezar otro repaso' })
    await waitFor(() => {
      expect(heading).toHaveFocus()
    })
    await user.keyboard('{Enter}')

    expect(router.state.location.pathname).toBe(PATH)
  })
})

describe('answers', () => {
  const result = practiceResult({ right: 1, hinted: 0, failed: 2 })
  result.answers[0] = practiceAnswer(1, { grade: 'WRONG', response: ['have been', ''] })
  result.answers[1] = practiceAnswer(2, { grade: 'WRONG', entryId: null })

  it('are folded by group and unfold with what was said', async () => {
    serve(result)
    const { user } = open()
    await title('Venga, ánimo')

    const failed = button(/Falladas/)
    expect(failed).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: /Con pista/ })).not.toBeInTheDocument()
    await user.click(failed)
    await user.click(button(/Acertadas/))

    expect(failed).toHaveAttribute('aria-expanded', 'true')
    expect(button(/Acertadas/)).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('have been · (nada)')).toBeInTheDocument()
    expect(screen.getAllByText(/Respondiste/)).toHaveLength(2)
    expect(screen.getAllByText('went', { selector: 'mark' })).toHaveLength(3)
  })

  it('link to their entry, except when it has been deleted', async () => {
    serve(result)
    const { user, router } = open()
    await title('Venga, ánimo')
    await user.click(button(/Falladas/))

    expect(screen.getAllByRole('link')).toHaveLength(1)
    await user.click(screen.getByRole('link'))

    expect(router.state.location.pathname).toBe('/entradas/entry-1')
    await act(() => router.navigate(-1))
    expect(await screen.findByRole('button', { name: /Falladas/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('asks for the result again when an entry changes', async () => {
    const reads = vi.fn()
    server.use(practiceResultHandlers.result(result, reads), practiceHandlers.summary())
    const { queryClient } = open()
    await title('Venga, ánimo')

    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(reads).toHaveBeenCalledTimes(2)
    })
  })

  it('does not animate the group opened with the keyboard on desktop', async () => {
    setViewport('desktop')
    serve(result)
    const { user } = open()
    await title('Venga, ánimo')

    button(/Falladas/).focus()
    await user.keyboard('{Enter}')
    const byKeyboard = button(/Falladas/).querySelector('[data-animated]')
    await user.click(button(/Acertadas/))

    expect(byKeyboard).toBeNull()
    expect(button(/Acertadas/).querySelector('[data-animated]')).not.toBeNull()
  })
})

describe('achievements', () => {
  const answers = [
    practiceAnswer(1, { mastered: true, sentence: "I'm used to waking up early.", changes: [] }),
    practiceAnswer(2, { mastered: true }),
    practiceAnswer(3, { grade: 'WRONG', restarted: true }),
    practiceAnswer(4, { grade: 'WRONG' }),
  ]

  it('shows what was mastered and what starts again', async () => {
    serve(practiceResult({ right: 2, hinted: 0, failed: 2, answers }))
    open()

    const section = await screen.findByRole('region', { name: 'Lo que has conseguido' })
    expect(within(section).getByText('2 dominadas')).toBeInTheDocument()
    expect(within(section).getByText('Vuelven a los 60 días para comprobarlas')).toBeInTheDocument()
    expect(within(section).getByText("I'm used to waking up early.")).toBeInTheDocument()
    expect(within(section).getByText('1 vuelve a empezar')).toBeInTheDocument()
  })

  it('speaks in singular of a single entry', async () => {
    serve(
      practiceResult({
        answers: [
          practiceAnswer(1, { mastered: true }),
          practiceAnswer(2, { grade: 'WRONG', restarted: true }),
        ],
      }),
    )
    open()

    const section = await screen.findByRole('region', { name: 'Lo que has conseguido' })
    expect(within(section).getByText('1 dominada')).toBeInTheDocument()
    expect(within(section).getByText('Vuelve a los 60 días para comprobarla')).toBeInTheDocument()
    expect(within(section).getByText('1 vuelve a empezar')).toBeInTheDocument()
    expect(within(section).getByText('La verás pronto otra vez')).toBeInTheDocument()
  })

  it('is about practising when nothing was mastered', async () => {
    serve(practiceResult({ answers: [practiceAnswer(1, { restarted: true })] }))
    open()

    expect(
      await screen.findByRole('region', { name: 'Para seguir practicando' }),
    ).toBeInTheDocument()
  })

  it('is left out when there is nothing to say', async () => {
    serve()
    open()
    await title('¡Muy bien!')

    expect(screen.queryByRole('region', { name: /conseguido|practicando/ })).not.toBeInTheDocument()
  })
})

describe('next step', () => {
  it('offers another review with what is left for today', async () => {
    serve(practiceResult(), { dueEntries: 7 })
    const { user, router } = open()

    await user.click(await screen.findByRole('button', { name: 'Empezar otro repaso' }))

    expect(router.state.location.pathname).toBe(PRACTICE_TEST_PATH)
  })

  it.each(['mobile', 'desktop'] as const)(
    'continues the review in progress instead of offering another one on %s',
    async (width) => {
      setViewport(width)
      serve(practiceResult(), { dueEntries: 13, ...IN_PROGRESS })
      const { user, router } = open()

      await user.click(await screen.findByRole('button', { name: 'Continuar repaso' }))

      expect(router.state.location.pathname).toBe(PRACTICE_TEST_PATH)
      expect(screen.queryByRole('button', { name: 'Empezar otro repaso' })).not.toBeInTheDocument()
    },
  )

  it('says that there is a review in progress', async () => {
    serve(practiceResult(), { dueEntries: 13, ...IN_PROGRESS })
    open()

    expect(await screen.findByText('Tienes un repaso a medias')).toBeInTheDocument()
    expect(screen.queryByText('Otro repaso, si te apetece')).not.toBeInTheDocument()
  })

  it('uses the singular for one', async () => {
    serve(practiceResult(), { dueEntries: 1 })
    open()

    expect(await screen.findByText('Te queda para hoy')).toBeInTheDocument()
  })

  it('tells when the next review is once up to date', async () => {
    serve(practiceResult(), { dueEntries: 0, nextReview: { date: '2026-12-18', entries: 5 } })
    open()

    expect(await screen.findByText('Estás al día')).toBeInTheDocument()
    expect(screen.getByText('Siguiente repaso: viernes 18, con 5')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Empezar otro repaso' })).not.toBeInTheDocument()
  })

  it('never shows the figures from before the review', async () => {
    const queryClient = createTestQueryClient()
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    queryClient.setQueryData(['practice', 'summary', timeZone], { dueEntries: 27 })
    serve(practiceResult(), { dueEntries: 7 })
    open({ queryClient })

    await title('¡Muy bien!')
    expect(screen.queryByText('27')).not.toBeInTheDocument()
    expect(await screen.findByText('7')).toBeInTheDocument()
  })

  it('only offers to go back when the summary fails', async () => {
    const queryClient = createTestQueryClient()
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    queryClient.setQueryData(['practice', 'summary', timeZone], { dueEntries: 27 })
    server.use(practiceResultHandlers.result(practiceResult()), practiceHandlers.serverError())
    open({ queryClient })
    await title('¡Muy bien!')

    await waitFor(() => {
      expect(screen.queryByTestId('next-step-loading')).not.toBeInTheDocument()
    })
    const next = screen.getByRole('region', { name: 'Siguiente paso' })
    expect(next).toHaveTextContent(/^Volver a Tests$/)
  })
})

describe('loading and failing', () => {
  it('shows a skeleton while it loads', async () => {
    server.use(
      http.get('/api/practice/tests/:id/result', () => new Promise<never>(() => undefined)),
      practiceHandlers.summary(),
    )
    open()

    expect(await screen.findByText('Cargando el resultado')).toBeInTheDocument()
  })

  it('offers to retry or leave when it fails', async () => {
    serve()
    server.use(practiceResultHandlers.resultProblem(500, 'INTERNAL_ERROR', { once: true }))
    const { user } = open()

    await title('No se ha podido cargar el resultado')
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Tus respuestas están guardadas. Comprueba la conexión y vuelve a intentarlo.',
    )
    await user.click(button('Reintentar'))

    await title('¡Muy bien!')
  })

  it('goes to Tests when there is no result', async () => {
    server.use(
      practiceResultHandlers.resultProblem(404, 'PRACTICE_RESULT_NOT_FOUND'),
      practiceHandlers.summary(),
    )
    const { router } = open()

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
    expect(router.state.historyAction).toBe('REPLACE')
  })
})

describe('leaving', () => {
  it('closes with the button', async () => {
    serve()
    const { user } = open()
    await title('¡Muy bien!')

    const [close] = screen.getAllByRole('button', { name: 'Volver a Tests' })
    if (!close) throw new Error('No close button')
    await user.click(close)

    expect(screen.getByText('Pantalla Tests')).toBeInTheDocument()
  })

  it.each([
    ['the title', () => screen.getByRole('heading', { level: 1 })],
    ['a group', () => button(/Falladas/)],
    ['the exit button', () => button(/^Volver a Tests/)],
    ['the next step', () => button('Empezar otro repaso')],
  ])('closes with Esc from %s', async (_, control) => {
    setViewport('desktop')
    serve()
    const { user } = open()
    await screen.findByRole('button', { name: 'Empezar otro repaso' })

    act(() => {
      control().focus()
    })
    await user.keyboard('{Escape}')

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
  })
})

describe('desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('has the next step inside the card', async () => {
    serve(practiceResult(), { dueEntries: 7 })
    open()

    const start = await screen.findByRole('button', { name: 'Empezar otro repaso' })
    expect(card()).toContainElement(start)
    expect(card()).toHaveTextContent('Te quedan 7 para hoy')
    expect(screen.getByText('Esc')).toBeInTheDocument()
  })

  it('keeps the incomplete chip and tells the next review', async () => {
    serve(practiceResult({ status: 'ABANDONED', questions: 27 }), {
      dueEntries: 0,
      nextReview: { date: '2026-12-18', entries: 5 },
    })
    open()

    await screen.findByText(/Estás al día/)
    expect(card()).toHaveTextContent('Incompleto · respondiste 20 de 27')
    // Without achievements there is no second column, and the answers take the whole width.
    const answers = screen.getByRole('region', { name: 'Tus respuestas' })
    expect(answers.parentElement?.children).toHaveLength(1)
    expect(card()).toHaveTextContent('Estás al día. Siguiente: viernes 18, con 5')
  })
})

describe('entrance', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it.each([
    ['fades the screen in after a click', () => fireEvent.pointerDown(window), true],
    ['is still after a key', () => fireEvent.keyDown(window, { key: 'Enter' }), false],
  ])('%s', async (_, arrive, animated) => {
    serve()
    arrive()
    open()

    await title('¡Muy bien!')

    expect(card()?.className.includes('enter')).toBe(animated)
    expect(screen.getByRole('region', { name: 'Tus respuestas' }).className.includes('enter')).toBe(
      animated,
    )
  })
})

describe('celebration', () => {
  const celebrating = () => card()?.getAttribute('data-celebrating')

  beforeEach(() => {
    setReducedMotion(false)
  })

  it('throws the confetti once, after finishing a perfect review', async () => {
    serve(PERFECT)
    const { router } = open({ justFinished: true })

    await title('¡Perfecto!')
    expect(pieces()).toHaveLength(40)
    expect(celebrating()).toBe('true')
    expect(router.state.location.state).toMatchObject({ justFinished: false })
    await wait(2300)

    expect(pieces()).toHaveLength(0)
    expect(celebrating()).toBeNull()
  })

  it('does not celebrate on coming back', async () => {
    serve(PERFECT)
    const { router } = open({ justFinished: true })
    await title('¡Perfecto!')

    await act(() => router.navigate('/entradas/entry-1'))
    await act(() => router.navigate(-1))

    await title('¡Perfecto!')
    expect(pieces()).toHaveLength(0)
    expect(celebrating()).toBeNull()
  })

  it('celebrates after a failed load is retried', async () => {
    serve(PERFECT)
    server.use(practiceResultHandlers.resultProblem(500, 'INTERNAL_ERROR', { once: true }))
    const { user } = open({ justFinished: true })
    await title('No se ha podido cargar el resultado')

    await user.click(button('Reintentar'))

    await title('¡Perfecto!')
    expect(pieces()).toHaveLength(40)
  })

  it.each([
    ['it was not just finished', PERFECT, false],
    ['a hint was used', practiceResult({ right: 19, hinted: 1, failed: 0 }), true],
    [
      'it is incomplete',
      practiceResult({ right: 5, hinted: 0, failed: 0, status: 'ABANDONED', questions: 20 }),
      true,
    ],
  ])('stays still when %s', async (_, result, justFinished) => {
    serve(result)
    open({ justFinished })

    await screen.findByRole('img', { name: '100 % de aciertos' })
    expect(pieces()).toHaveLength(0)
    expect(celebrating()).toBeNull()
  })

  it('only fades with reduced motion', async () => {
    setReducedMotion(true)
    serve(PERFECT)
    open({ justFinished: true })

    await title('¡Perfecto!')
    expect(pieces()).toHaveLength(0)
  })
})
