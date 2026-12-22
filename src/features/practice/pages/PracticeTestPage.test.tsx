import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { invalidateDependentQueries } from '@/shared/api/dependentQueries'
import { setViewport } from '@/shared/test/matchMedia'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { PRACTICE_TEST_PATH } from '../paths'
import {
  fakePracticeTest,
  practiceQuestion,
  practiceTestHandlers,
  TEST_ID,
  type FakeQuestion,
} from '../testing/practiceTestHandlers'
import { PracticeTestPage } from './PracticeTestPage'
import { PreparePracticeTestPage } from './PreparePracticeTestPage'

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
})

const QUESTION_PATH = `${PRACTICE_TEST_PATH}/${TEST_ID}`
const RESULT_PATH = `${QUESTION_PATH}/resultado`

function open(path = QUESTION_PATH, queryClient = createTestQueryClient()) {
  const view = renderRoutes(
    [
      { path: '/tests', element: <p>Pantalla Tests</p> },
      {
        path: PRACTICE_TEST_PATH,
        element: (
          <StrictMode>
            <PreparePracticeTestPage />
          </StrictMode>
        ),
      },
      { path: `${PRACTICE_TEST_PATH}/:testId`, element: <PracticeTestPage /> },
      { path: `${PRACTICE_TEST_PATH}/:testId/resultado`, element: <p>Resultado</p> },
    ],
    path,
    { queryClient },
  )
  return { ...view, user: userEvent.setup({ advanceTimers: vi.advanceTimersByTime.bind(vi) }) }
}

function start(questions: FakeQuestion[], options?: Parameters<typeof fakePracticeTest>[1]) {
  const fake = fakePracticeTest(questions, options)
  server.use(...fake.handlers)
  return fake
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const heading = (name: string) => screen.findByRole('heading', { level: 1, name })
const bar = () => screen.getByRole('progressbar', { name: 'Progreso del repaso' })

const COUNTDOWN_NOTE = 'Siguiente en un momento · toca para seguir ya'
const successPanel = async () => (await screen.findByText(COUNTDOWN_NOTE)).closest('section')

async function wait(milliseconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(milliseconds))
}

describe('preparing', () => {
  it('asks once with the device time zone and replaces the route with the question', async () => {
    const fake = start([practiceQuestion('choose')])
    const { router } = open(PRACTICE_TEST_PATH)

    expect(screen.getByRole('heading', { name: 'Preparando tu repaso…' })).toBeInTheDocument()
    expect(
      screen.getByText('Primero, lo que lleva más tiempo esperando y lo que más te cuesta.'),
    ).toBeInTheDocument()
    await heading('¿Cuál es correcta?')

    expect(fake.calls.starts).toEqual([
      { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
    ])
    expect(router.state.location.pathname).toBe(QUESTION_PATH)
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('offers to retry or leave when it cannot be prepared', async () => {
    start([practiceQuestion('choose')])
    server.use(practiceTestHandlers.offlineStart())
    const { user } = open(PRACTICE_TEST_PATH)

    await heading('No se ha podido preparar el repaso')
    expect(
      screen.getByText(
        'Comprueba la conexión y vuelve a intentarlo. No se ha empezado ningún repaso.',
      ),
    ).toBeInTheDocument()
    await user.click(button('Reintentar'))

    await heading('¿Cuál es correcta?')
  })

  it('goes back to Tests', async () => {
    server.use(practiceTestHandlers.offlineStart())
    const { user, router } = open(PRACTICE_TEST_PATH)

    await user.click(await screen.findByRole('button', { name: 'Volver a Tests', description: '' }))

    expect(router.state.location.pathname).toBe('/tests')
  })
})

describe('header', () => {
  it('counts the questions and marks the answered and current segments', async () => {
    start([practiceQuestion('choose', 8)], { answered: 7, questions: 20 })
    open()
    await heading('¿Cuál es correcta?')

    expect(screen.getByText('de 20').parentElement).toHaveTextContent('8 de 20')
    expect(bar()).toHaveAttribute('aria-valuenow', '7')
    expect(bar()).toHaveAttribute('aria-valuemax', '20')
    const classes = [...bar().children].map((segment) => segment.className)
    expect(new Set(classes.slice(0, 7)).size).toBe(1)
    expect(classes[7]).not.toBe(classes[6])
    expect(classes[8]).not.toBe(classes[7])
    expect(new Set(classes.slice(8)).size).toBe(1)
    expect(screen.getByText('Error')).toBeInTheDocument()
  })

  it('shows 19 segments after a question has been skipped', async () => {
    start([practiceQuestion('choose', 3)], { answered: 2, questions: 19 })
    open()
    await heading('¿Cuál es correcta?')

    expect(bar().children).toHaveLength(19)
    expect(screen.getByText('de 19')).toBeInTheDocument()
  })
})

describe('which one is correct', () => {
  it('sends the touched sentence and shows the success panel, then advances on its own', async () => {
    const fake = start([practiceQuestion('choose', 1), practiceQuestion('options', 2)])
    const { user } = open()
    await heading('¿Cuál es correcta?')

    await wait(500)
    await user.click(screen.getByRole('radio', { name: /the problem to me/ }))

    const panel = (await successPanel()) ?? document.body
    expect(panel).toHaveAttribute('role', 'status')
    expect(within(panel).getByText('the problem to me').tagName).toBe('MARK')
    expect(screen.getByRole('img', { name: 'Correcta' })).toBeInTheDocument()
    expect(fake.answers[0]).toMatchObject({
      step: 'CHOOSE',
      response: ['She explained the problem to me.'],
    })
    expect(fake.answers[0]?.elapsedMs).toBeGreaterThanOrEqual(500)

    await wait(1000)
    await heading('Completa la frase')
  })

  it('advances as soon as the screen is touched', async () => {
    start([practiceQuestion('choose', 1), practiceQuestion('options', 2)])
    const { user } = open()
    await heading('¿Cuál es correcta?')
    await user.click(screen.getByRole('radio', { name: /the problem to me/ }))

    await user.click(await screen.findByText(COUNTDOWN_NOTE))

    expect(screen.getByRole('heading', { name: 'Completa la frase' })).toBeInTheDocument()
  })

  it('asks which one sounds more natural for an improvement', async () => {
    start([practiceQuestion('choose', 1, { entryType: 'IMPROVEMENT' })])
    open()

    await heading('¿Cuál suena más natural?')
    expect(screen.getByText('Mejora')).toBeInTheDocument()
  })

  it('keeps a failed correction on screen until «Siguiente», without explanation if there is none', async () => {
    start([practiceQuestion('choose', 1, { explanation: null }), practiceQuestion('options', 2)])
    const { user } = open()
    await heading('¿Cuál es correcta?')

    await user.click(screen.getByRole('radio', { name: /explained me/ }))

    const panel = await screen.findByRole('alert')
    expect(panel).toHaveTextContent('Respuesta incorrectaLo correcto')
    expect(panel).not.toHaveTextContent('yesterday')
    expect(screen.getByRole('img', { name: 'Tu respuesta, incorrecta' })).toBeInTheDocument()
    await wait(3000)
    expect(screen.getByRole('heading', { name: '¿Cuál es correcta?' })).toBeInTheDocument()

    await user.click(button('Siguiente'))
    await heading('Completa la frase')
  })
})

describe('fill the gap with options', () => {
  it('fills the gap with the chosen option and explains the failure', async () => {
    const fake = start([practiceQuestion('options', 1), practiceQuestion('choose', 2)])
    const { user } = open()
    await heading('Completa la frase')
    expect(screen.getByRole('img', { name: 'Hueco por completar' })).toBeInTheDocument()

    await user.click(button('have went'))

    const panel = await screen.findByRole('alert')
    expect(panel).toHaveTextContent('Respuesta incorrecta')
    expect(panel).toHaveTextContent('Pasado simple con «yesterday».')
    expect(
      screen.getByRole('img', { name: 'Tu respuesta, incorrecta: have went' }),
    ).toBeInTheDocument()
    expect(fake.answers[0]).toMatchObject({ step: 'CHOOSE', response: ['have went'] })
  })

  it('shows the empty option as «(nada)»', async () => {
    const fake = start([practiceQuestion('options', 1), practiceQuestion('choose', 2)])
    const { user } = open()
    await heading('Completa la frase')

    await user.click(button('(nada)'))

    await screen.findByRole('alert')
    expect(fake.answers[0]?.response).toEqual([''])
  })

  it('fills two gaps in order and sends both at once', async () => {
    const fake = start([practiceQuestion('twoGaps', 1), practiceQuestion('choose', 2)])
    const { user } = open()
    await heading('Completa la frase')

    await user.click(button('have been living'))

    expect(screen.getByText('Hueco 2 de 2')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Hueco 1: have been living' })).toBeInTheDocument()
    expect(fake.answers).toHaveLength(0)

    await user.click(button('since'))

    await successPanel()
    expect(fake.answers[0]?.response).toEqual(['have been living', 'since'])
  })
})

describe('write what is missing', () => {
  const field = () => screen.getByRole('textbox', { name: 'Lo que va en el hueco' })

  async function failWriting(...questions: FakeQuestion[]) {
    const fake = start(questions)
    const view = open()
    await heading('Escribe lo que falta')
    await view.user.type(field(), 'goed{Enter}')
    await screen.findByText(/Pide una pista/)
    return { ...view, fake }
  }

  it('shows what is typed in the gap and sends it with Intro', async () => {
    const fake = start([practiceQuestion('write', 1), practiceQuestion('choose', 2)])
    const { user } = open()
    await heading('Escribe lo que falta')

    expect(field()).toHaveFocus()
    expect(field()).toHaveAttribute('placeholder', 'Escribe lo que va en el hueco')
    expect(field()).toHaveAttribute('autocapitalize', 'off')
    await user.click(button('Comprobar'))
    expect(fake.answers).toHaveLength(0)

    await user.type(field(), 'went')
    expect(screen.getByRole('img', { name: 'Hueco: went' })).toBeInTheDocument()
    await user.type(field(), '{Enter}')

    await successPanel()
    expect(fake.answers[0]).toMatchObject({ step: 'WRITE', response: ['went'] })
  })

  it('offers a hint or the solution after failing', async () => {
    await failWriting(practiceQuestion('write', 1))

    expect(screen.getByRole('alert')).toHaveTextContent('Respuesta incorrecta')
    expect(screen.getByRole('img', { name: 'Tu respuesta, incorrecta: goed' })).toBeInTheDocument()
    expect(button('Ver solución')).toBeInTheDocument()
    expect(button('Pedir pista')).toBeInTheDocument()
  })

  it('gives options as a hint, with the attempt struck through', async () => {
    const { user, fake } = await failWriting(
      practiceQuestion('write', 1),
      practiceQuestion('choose', 2),
    )

    await user.click(button('Pedir pista'))

    expect(screen.getByRole('heading', { name: 'Elige lo que va en el hueco' })).toBeInTheDocument()
    expect(screen.getByText('Con pista')).toBeInTheDocument()
    expect(
      screen.getByText('Si aciertas con pista, la entrada se queda en su nivel.'),
    ).toBeInTheDocument()

    await user.click(button('went'))

    await successPanel()
    expect(fake.answers[1]).toMatchObject({ step: 'HINT', response: ['went'] })
  })

  it('shows the solution', async () => {
    const { user, fake } = await failWriting(
      practiceQuestion('write', 1),
      practiceQuestion('choose', 2),
    )

    await user.click(button('Ver solución'))

    expect(await screen.findByText('La solución')).toBeInTheDocument()
    expect(fake.answers[1]).toMatchObject({ step: 'SOLUTION', response: [] })
    expect(screen.getByRole('img', { name: 'Tu respuesta, incorrecta: goed' })).toBeInTheDocument()
  })

  it('opens directly on the failed state when the test is resumed', async () => {
    start([practiceQuestion('write', 1, { state: 'WRITE_FAILED', writtenAttempt: ['goed'] })])
    open()

    expect(await screen.findByText(/Pide una pista/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Tu respuesta, incorrecta: goed' })).toBeInTheDocument()
  })
})

describe('an answer that is not saved', () => {
  it('keeps what was typed and sends exactly the same again', async () => {
    const fake = start([practiceQuestion('write', 1), practiceQuestion('choose', 2)])
    server.use(practiceTestHandlers.offlineAnswer())
    const { user } = open()
    await heading('Escribe lo que falta')

    await user.type(screen.getByRole('textbox'), 'went{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent('No se ha guardado tu respuesta')
    expect(screen.getByRole('textbox')).toHaveValue('went')
    await wait(2000)
    expect(screen.queryByText(COUNTDOWN_NOTE)).not.toBeInTheDocument()

    await user.click(button('Reintentar'))

    await successPanel()
    expect(fake.answers).toHaveLength(1)
    expect(fake.answers[0]?.response).toEqual(['went'])
  })

  it('offers to retry inside the failed panel when the solution cannot be saved', async () => {
    const fake = start([
      practiceQuestion('write', 1, { state: 'WRITE_FAILED', writtenAttempt: ['goed'] }),
    ])
    server.use(practiceTestHandlers.offlineAnswer())
    const { user } = open()
    await screen.findByText(/Pide una pista/)

    await user.click(button('Ver solución'))
    await user.click(await screen.findByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('La solución')).toBeInTheDocument()
    expect(fake.answers).toMatchObject([{ step: 'SOLUTION', response: [] }])
  })

  it('asks for the test again when the question is no longer available', async () => {
    const fake = start([practiceQuestion('choose', 1), practiceQuestion('options', 2)])
    server.use(practiceTestHandlers.answerProblem(409, 'PRACTICE_QUESTION_UNAVAILABLE'))
    const { user } = open()
    await heading('¿Cuál es correcta?')
    fake.queue.shift()

    await user.click(screen.getByRole('radio', { name: /explained me/ }))

    await heading('Completa la frase')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('goes to the result when the test is already finished', async () => {
    start([practiceQuestion('choose', 1)])
    server.use(practiceTestHandlers.answerProblem(409, 'PRACTICE_TEST_FINISHED'))
    const { user } = open()
    await heading('¿Cuál es correcta?')

    await user.click(screen.getByRole('radio', { name: /explained me/ }))

    expect(await screen.findByText('Resultado')).toBeInTheDocument()
  })
})

describe('leaving and finishing', () => {
  async function askToExit() {
    const fake = start([practiceQuestion('choose', 3)], { answered: 2, questions: 20 })
    const view = open()
    await heading('¿Cuál es correcta?')
    await view.user.click(button('Salir del repaso'))
    return { ...view, fake }
  }

  it('tells what has been done and what is left', async () => {
    await askToExit()

    const sheet = screen.getByRole('dialog', { name: '¿Salir del repaso?' })
    expect(sheet).toHaveTextContent('Llevas 2 de 20. Lo que has respondido ya cuenta.')
    expect(sheet).toHaveTextContent('Lo retomas desde Tests, donde lo dejaste')
    expect(sheet).toHaveTextContent('Las 18 que faltan siguen para repasar')
  })

  it('leaves for later without calling the server', async () => {
    const { user, router, fake } = await askToExit()

    await user.click(button(/Seguir más tarde/))

    expect(router.state.location.pathname).toBe('/tests')
    expect(fake.calls.abandons).toBe(0)
  })

  it('abandons and opens the result, refreshing the summary', async () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['practice', 'summary', 'UTC'], {})
    const fake = start([practiceQuestion('choose', 3)], { answered: 2, questions: 20 })
    const { user, router } = open(QUESTION_PATH, queryClient)
    await heading('¿Cuál es correcta?')

    await user.click(button('Salir del repaso'))
    await user.click(button(/Abandonar repaso/))

    await screen.findByText('Resultado')
    expect(router.state.location.pathname).toBe(RESULT_PATH)
    expect(router.state.location.state).toBeNull()
    expect(router.state.historyAction).toBe('REPLACE')
    expect(fake.calls.abandons).toBe(1)
    expect(queryClient.getQueryState(['practice', 'summary', 'UTC'])?.isInvalidated).toBe(true)
  })

  it('abandons with nothing answered and goes to Tests without opening a result', async () => {
    start([practiceQuestion('choose', 1)])
    const { user, router } = open()
    const visited: string[] = []
    router.subscribe(({ location }) => visited.push(location.pathname))
    await heading('¿Cuál es correcta?')

    await user.click(button('Salir del repaso'))
    await user.click(button(/Abandonar repaso/))

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
    expect(visited).not.toContain(RESULT_PATH)
  })

  it('keeps answering after closing the sheet', async () => {
    const { user } = await askToExit()

    await user.click(button('Seguir repasando'))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('opens the result after the correction of the last question', async () => {
    const queryClient = createTestQueryClient()
    queryClient.setQueryData(['practice', 'summary', 'UTC'], {})
    start([practiceQuestion('choose', 20)], { answered: 19, questions: 20 })
    const { user, router } = open(QUESTION_PATH, queryClient)
    await heading('¿Cuál es correcta?')

    await user.click(screen.getByRole('radio', { name: /the problem to me/ }))
    await successPanel()
    expect(router.state.location.pathname).toBe(QUESTION_PATH)
    await wait(1000)

    expect(await screen.findByText('Resultado')).toBeInTheDocument()
    expect(router.state.location.state).toEqual({ justFinished: true })
    expect(router.state.historyAction).toBe('REPLACE')
    expect(queryClient.getQueryState(['practice', 'summary', 'UTC'])?.isInvalidated).toBe(true)
  })

  it('goes to Tests when the test does not exist', async () => {
    server.use(practiceTestHandlers.missingTest())
    open()

    expect(await screen.findByText('Pantalla Tests')).toBeInTheDocument()
  })

  it('goes to the result of a test that is no longer in progress', async () => {
    const fake = start([practiceQuestion('choose', 1)])
    fake.state.status = 'COMPLETED'
    fake.state.answered = 1
    const { router } = open()

    expect(await screen.findByText('Resultado')).toBeInTheDocument()
    expect(router.state.location.state).toBeNull()
  })

  it('asks for the test again when an entry changes', async () => {
    const fake = start([practiceQuestion('choose', 1)])
    const { queryClient } = open()
    await heading('¿Cuál es correcta?')

    act(() => {
      invalidateDependentQueries(queryClient, 'entries')
    })

    await waitFor(() => {
      expect(fake.calls.reads).toBe(2)
    })
  })
})

describe('on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('picks with 1-3, goes on with Intro and asks to leave with Esc', async () => {
    const fake = start([practiceQuestion('options', 1), practiceQuestion('choose', 2)])
    const { user } = open()
    await heading('Completa la frase')
    expect(screen.getByText('1, 2 y 3 para elegir · Esc para salir')).toBeInTheDocument()

    await user.keyboard('1')

    expect(await screen.findByRole('alert')).toHaveTextContent('Respuesta incorrecta')
    expect(fake.answers[0]?.response).toEqual(['have went'])
    expect(screen.getByText('Intro para seguir · Esc para salir')).toBeInTheDocument()

    await user.keyboard('{Enter}')
    await heading('¿Cuál es correcta?')

    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog', { name: '¿Salir del repaso?' })).toBeInTheDocument()
  })

  it('has the field under the sentence and does not take digits as shortcuts', async () => {
    const fake = start([practiceQuestion('write', 1)])
    const { user } = open()
    await heading('Escribe lo que falta')

    expect(screen.getByText('Intro para comprobar · Esc para salir')).toBeInTheDocument()
    expect(button(/Comprobar/)).toHaveTextContent('Intro')
    await user.type(screen.getByRole('textbox'), '12')

    expect(screen.getByRole('textbox')).toHaveValue('12')
    expect(fake.answers).toHaveLength(0)
  })
})

describe('corrections after review', () => {
  const card = (name: RegExp) => screen.getByRole('radio', { name })
  const sheet = () => screen.queryByRole('dialog', { name: '¿Salir del repaso?' })

  it('goes on with Intro although the focus stays on the answered card', async () => {
    setViewport('desktop')
    start([practiceQuestion('choose', 1), practiceQuestion('options', 2)])
    const { user } = open()
    await heading('¿Cuál es correcta?')
    await user.click(card(/explained me/))
    await screen.findByRole('alert')
    expect(card(/explained me/)).toHaveFocus()

    await user.keyboard('{Enter}')

    await heading('Completa la frase')
  })

  it('keeps Intro as the click of a focused «Salir»', async () => {
    setViewport('desktop')
    start([practiceQuestion('choose', 1), practiceQuestion('options', 2)])
    const { user } = open()
    await heading('¿Cuál es correcta?')
    await user.click(card(/explained me/))
    await screen.findByRole('alert')
    button('Salir').focus()

    await user.keyboard('{Enter}')

    expect(sheet()).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '¿Cuál es correcta?' })).toBeInTheDocument()
  })

  it('goes on with Intro after writing the right answer, not with the one that sends it', async () => {
    setViewport('desktop')
    start([practiceQuestion('write', 1), practiceQuestion('choose', 2)])
    const { user } = open()
    await heading('Escribe lo que falta')

    await user.type(screen.getByRole('textbox'), 'went{Enter}')
    await successPanel()
    expect(screen.getByRole('textbox')).toHaveFocus()

    await user.keyboard('{Enter}')

    expect(screen.getByRole('heading', { name: '¿Cuál es correcta?' })).toBeInTheDocument()
  })

  it('advances when a card is touched with the success panel', async () => {
    start([practiceQuestion('choose', 1), practiceQuestion('options', 2)])
    const { user } = open()
    await heading('¿Cuál es correcta?')
    await user.click(card(/the problem to me/))
    await successPanel()

    await user.click(card(/explained me/))

    expect(screen.getByRole('heading', { name: 'Completa la frase' })).toBeInTheDocument()
  })

  it('shows «(nada)» as chosen in the first of two gaps', async () => {
    const fake = practiceQuestion('twoGaps', 1)
    fake.question.exercise.gaps = [{ options: ['', 'live'] }, { options: ['from', 'since'] }]
    start([fake])
    const { user } = open()
    await heading('Completa la frase')
    expect(screen.getByRole('img', { name: 'Hueco 2, por completar' })).toBeInTheDocument()

    await user.click(button('(nada)'))

    expect(screen.getByRole('img', { name: 'Hueco 1: (nada)' })).toHaveTextContent('(nada)')
  })

  it('counts the time of the solution and of the hint from when each one appears', async () => {
    const written = () => practiceQuestion('write', 1)
    const fake = start([written(), practiceQuestion('write', 2)])
    const { user } = open()
    const fail = async () => {
      await heading('Escribe lo que falta')
      await wait(5000)
      await user.type(screen.getByRole('textbox'), 'goed{Enter}')
      await screen.findByText(/Pide una pista/)
    }

    await fail()
    await wait(1000)
    await user.click(button('Ver solución'))
    await user.click(await screen.findByRole('button', { name: 'Siguiente' }))
    await fail()
    await wait(5000)
    await user.click(button('Pedir pista'))
    await wait(1000)
    await user.click(button('went'))
    await successPanel()

    const [, solution, , hint] = fake.answers
    expect(solution?.elapsedMs).toBeGreaterThanOrEqual(1000)
    expect(solution?.elapsedMs).toBeLessThan(5000)
    expect(hint?.elapsedMs).toBeGreaterThanOrEqual(1000)
    expect(hint?.elapsedMs).toBeLessThan(5000)
  })

  it('closes the sheet and says so when abandoning fails', async () => {
    start([practiceQuestion('choose', 1)])
    server.use(practiceTestHandlers.abandonProblem(500, 'INTERNAL_ERROR'))
    const { user } = open()
    await heading('¿Cuál es correcta?')
    await user.click(button('Salir del repaso'))

    await user.click(button(/Abandonar repaso/))

    expect(await screen.findByText('No se ha podido abandonar el repaso')).toBeInTheDocument()
    await waitFor(() => {
      expect(sheet()).not.toBeInTheDocument()
    })
  })

  it('goes to the result without a warning when abandoning a finished test', async () => {
    start([practiceQuestion('choose', 1)])
    server.use(practiceTestHandlers.abandonProblem(409, 'PRACTICE_TEST_FINISHED'))
    const { user } = open()
    await heading('¿Cuál es correcta?')
    await user.click(button('Salir del repaso'))

    await user.click(button(/Abandonar repaso/))

    expect(await screen.findByText('Resultado')).toBeInTheDocument()
    expect(screen.queryByText('No se ha podido abandonar el repaso')).not.toBeInTheDocument()
  })

  it.each([
    ['mobile', 'the X'],
    ['desktop', 'Esc'],
  ] as const)(
    'goes straight to the result of a finished test on %s with %s',
    async (viewport, how) => {
      setViewport(viewport)
      start([practiceQuestion('choose', 1)])
      const { user } = open()
      await heading('¿Cuál es correcta?')
      await user.click(card(/explained me/))
      await screen.findByRole('alert')

      if (how === 'Esc') await user.keyboard('{Escape}')
      else await user.click(button('Salir del repaso'))

      expect(await screen.findByText('Resultado')).toBeInTheDocument()
      expect(sheet()).not.toBeInTheDocument()
    },
  )

  it('speaks of the only question left in singular', async () => {
    start([practiceQuestion('choose', 20)], { answered: 19, questions: 20 })
    const { user } = open()
    await heading('¿Cuál es correcta?')

    await user.click(button('Salir del repaso'))

    expect(sheet()).toHaveTextContent('La que falta sigue para repasar')
  })

  it.each([
    ['{Enter}', true],
    ['click', false],
  ])(
    'animates the failed writing panel unless it was sent with the keyboard (%s)',
    async (how, instant) => {
      setViewport('desktop')
      start([practiceQuestion('write', 1)])
      const { user } = open()
      await heading('Escribe lo que falta')

      await user.type(screen.getByRole('textbox'), 'goed')
      if (how === 'click') await user.click(button(/Comprobar/))
      else await user.keyboard(how)

      const panel = (await screen.findByText(/Pide una pista/)).closest('section')
      expect(panel?.className.includes('instant')).toBe(instant)
    },
  )

  it('puts the unsaved warning above the cards', async () => {
    start([practiceQuestion('choose', 1)])
    server.use(practiceTestHandlers.offlineAnswer())
    const { user } = open()
    await heading('¿Cuál es correcta?')

    await user.click(card(/explained me/))

    const alert = await screen.findByRole('alert')
    expect(alert.compareDocumentPosition(screen.getByRole('radiogroup'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })

  it('names only the shortcuts of the options there are', async () => {
    setViewport('desktop')
    const fake = practiceQuestion('options', 1)
    fake.question.exercise.gaps = [{ options: ['went', 'have went'] }]
    start([fake])
    open()
    await heading('Completa la frase')

    expect(screen.getByText('1 y 2 para elegir · Esc para salir')).toBeInTheDocument()
  })

  it('does not let a gap take more than the API accepts', async () => {
    start([practiceQuestion('write', 1)])
    open()
    await heading('Escribe lo que falta')

    expect(screen.getByRole('textbox')).toHaveAttribute('maxlength', '500')
  })
})
