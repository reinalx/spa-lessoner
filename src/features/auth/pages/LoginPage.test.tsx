import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { sessionQueryKey, type Session } from '../model/session'
import { authHandlers } from '../testing/authHandlers'
import { LoginPage } from './LoginPage'

const routes = [
  { path: 'acceso', element: <LoginPage /> },
  { index: true, element: <h1>Registros</h1> },
]

async function openLogin() {
  server.use(authHandlers.signedOut())
  const view = renderRoutes(routes, '/acceso')
  await screen.findByRole('heading', { name: 'Entra en tu cuaderno' })
  return { ...view, user: userEvent.setup() }
}

const username = () => screen.getByLabelText('Usuario')
const password = () => screen.getByLabelText('Contraseña')
const submitButton = () => screen.getByRole('button', { name: /Entrar|Entrando/ })

async function logInWith(user: ReturnType<typeof userEvent.setup>, credentials = 'lessoner') {
  await user.type(username(), credentials)
  await user.type(password(), 'cuaderno-2026')
  await user.click(submitButton())
}

function roleOf(text: string) {
  return screen.getByText(text).closest('[role]')?.getAttribute('role')
}

describe('LoginPage', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  describe('H9-Acceso-movil', () => {
    it('asks for the username and password with the attributes password managers need', async () => {
      await openLogin()

      expect(username()).toHaveAttribute('autocomplete', 'username')
      expect(username()).toHaveAttribute('autocapitalize', 'none')
      expect(username()).toHaveAttribute('autocorrect', 'off')
      expect(username()).toHaveAttribute('spellcheck', 'false')
      expect(password()).toHaveAttribute('autocomplete', 'current-password')
      expect(password()).toHaveAttribute('type', 'password')
      expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
      expect(screen.queryByText(/30 días/)).not.toBeInTheDocument()
    })

    it('enters the entries section with the right credentials', async () => {
      let received: unknown
      const { user, router } = await openLogin()
      server.use(
        authHandlers.logInAccepted((credentials) => {
          received = credentials
        }),
      )

      await logInWith(user)

      expect(await screen.findByRole('heading', { name: 'Registros' })).toBeInTheDocument()
      expect(received).toEqual({ username: 'lessoner', password: 'cuaderno-2026' })
      expect(router.state.location.pathname).toBe('/')
      expect(router.state.historyAction).toBe('REPLACE')
    })

    it('submits with Enter from the password field', async () => {
      const { user } = await openLogin()
      server.use(authHandlers.logInAccepted())

      await user.type(username(), 'lessoner')
      await user.type(password(), 'cuaderno-2026{Enter}')

      expect(await screen.findByRole('heading', { name: 'Registros' })).toBeInTheDocument()
    })

    it('goes straight to the entries section when there is already a session', async () => {
      server.use(authHandlers.signedIn())

      renderRoutes(routes, '/acceso')

      expect(await screen.findByRole('heading', { name: 'Registros' })).toBeInTheDocument()
    })

    it('discards the cached data except the session when it opens', async () => {
      const queryClient = createTestQueryClient()
      queryClient.setQueryData(['entries'], ['private'])
      server.use(authHandlers.signedOut())

      renderRoutes(routes, '/acceso', { queryClient })
      await screen.findByRole('heading', { name: 'Entra en tu cuaderno' })

      await waitFor(() => {
        expect(queryClient.getQueryData(['entries'])).toBeUndefined()
      })
      expect(queryClient.getQueryData(sessionQueryKey)).toEqual({ status: 'anonymous' })
    })
  })

  describe('H9-AccesoCamposVacios-movil', () => {
    it('asks for the missing fields without calling the API', async () => {
      const { user } = await openLogin()

      await user.click(submitButton())

      expect(username()).toBeInvalid()
      expect(username()).toHaveAccessibleDescription('Escribe tu usuario')
      expect(password()).toBeInvalid()
      expect(password()).toHaveAccessibleDescription('Escribe tu contraseña')
      expect(username()).toHaveFocus()
    })

    it('focuses the first field that is empty and treats spaces as empty', async () => {
      const { user } = await openLogin()

      await user.type(username(), '   ')
      await user.type(password(), 'cuaderno-2026')
      await user.click(submitButton())

      expect(username()).toBeInvalid()
      expect(password()).toBeValid()

      await user.clear(username())
      await user.type(username(), 'lessoner')
      await user.clear(password())
      await user.click(submitButton())

      expect(password()).toHaveFocus()
    })

    it('clears the error of a field when it is typed in', async () => {
      const { user } = await openLogin()
      await user.click(submitButton())

      await user.type(username(), 'l')

      expect(username()).toBeValid()
      expect(password()).toBeInvalid()
    })
  })

  describe('H9-AccesoEntrando-movil', () => {
    it('shows the progress and does not admit another submission', async () => {
      let attempts = 0
      const { user } = await openLogin()
      server.use(
        http.post('/api/auth/login', async () => {
          attempts += 1
          await delay('infinite')
        }),
      )

      await logInWith(user)

      const button = screen.getByRole('button', { name: 'Entrando…' })
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('aria-busy', 'true')
      await user.type(password(), '{Enter}')
      expect(attempts).toBe(1)
    })
  })

  describe('H9-AccesoIncorrectas-movil', () => {
    it('shows a generic message, keeps the username and focuses an empty password', async () => {
      const { user } = await openLogin()
      server.use(authHandlers.logInRejected())

      await logInWith(user)

      expect(await screen.findByText('Usuario o contraseña incorrectos.')).toBeInTheDocument()
      expect(roleOf('Usuario o contraseña incorrectos.')).toBe('alert')
      expect(username()).toHaveValue('lessoner')
      expect(username()).toBeValid()
      expect(password()).toHaveValue('')
      expect(password()).toBeValid()
      expect(password()).toHaveFocus()
    })

    it('removes the previous message on the next attempt', async () => {
      const { user } = await openLogin()
      server.use(authHandlers.logInRejected())
      await logInWith(user)
      await screen.findByText('Usuario o contraseña incorrectos.')
      server.use(http.post('/api/auth/login', () => delay('infinite')))

      await user.type(password(), 'otra')
      await user.click(submitButton())

      expect(screen.queryByText('Usuario o contraseña incorrectos.')).not.toBeInTheDocument()
    })
  })

  describe('H9-AccesoBloqueado-movil', () => {
    async function lockOut() {
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] })
      const view = await openLogin()
      server.use(authHandlers.logInLocked(900))
      await logInWith(view.user)
      await screen.findByText('Acceso bloqueado 15 minutos')
      return view
    }

    it('shows the lock with a countdown that goes down every second', async () => {
      await lockOut()

      expect(roleOf('Acceso bloqueado 15 minutos')).toBe('alert')
      expect(screen.getByText('15:00')).toBeInTheDocument()

      act(() => {
        vi.advanceTimersByTime(28_000)
      })

      expect(screen.getByText('14:32')).toBeInTheDocument()
    })

    it('tells screen readers once, in minutes, and not every second', async () => {
      await lockOut()

      expect(screen.getByText('15:00').parentElement).toHaveAttribute('aria-hidden', 'true')
      expect(
        screen.getByText('Has fallado 5 veces seguidas. Podrás volver a intentarlo en 15 minutos.'),
      ).toHaveClass('visually-hidden')
    })

    it('blocks the submission, also with Enter, until the countdown ends', async () => {
      let attempts = 0
      const { user } = await lockOut()
      server.use(
        authHandlers.logInAccepted(() => {
          attempts += 1
        }),
      )

      expect(screen.getByRole('button', { name: 'Entrar' })).toBeDisabled()
      await user.type(username(), '{Enter}')
      expect(attempts).toBe(0)
    })

    it('removes the notice and enables the button when the countdown reaches zero', async () => {
      await lockOut()

      act(() => {
        vi.advanceTimersByTime(900_000)
      })

      expect(screen.queryByText('Acceso bloqueado 15 minutos')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
      expect(screen.queryByText(/30 días/)).not.toBeInTheDocument()
    })
  })

  describe('H9-AccesoSinConexion-movil', () => {
    it('warns about the connection and keeps what was typed', async () => {
      const { user } = await openLogin()
      server.use(authHandlers.logInOffline())

      await logInWith(user)

      const message = 'No hay conexión. Comprueba tu red y vuelve a intentarlo.'
      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(roleOf(message)).toBe('alert')
      expect(username()).toHaveValue('lessoner')
      expect(password()).toHaveValue('cuaderno-2026')
    })
  })

  describe('server errors', () => {
    it('shows a generic message and keeps what was typed after a 500', async () => {
      const { user } = await openLogin()
      server.use(authHandlers.logInUnavailable())

      await logInWith(user)

      expect(
        await screen.findByText('No se ha podido entrar. Inténtalo de nuevo.'),
      ).toBeInTheDocument()
      expect(username()).toHaveValue('lessoner')
      expect(password()).toHaveValue('cuaderno-2026')
    })
  })

  describe('H9-SesionCerrada-movil y H9-SesionCaducada-movil', () => {
    function openWithSession(session: Session) {
      const queryClient = createTestQueryClient()
      queryClient.setQueryData(sessionQueryKey, session)
      renderRoutes(routes, '/acceso', { queryClient })
    }

    it('says the session was closed on this device', () => {
      openWithSession({ status: 'anonymous', endedBy: 'logout' })

      const message = 'Has cerrado sesión en este dispositivo.'
      expect(screen.getByText(message)).toBeInTheDocument()
      expect(roleOf(message)).toBe('status')
    })

    it('says the session expired', () => {
      openWithSession({ status: 'anonymous', endedBy: 'expiry' })

      const message = 'Tu sesión ha caducado. Vuelve a entrar para seguir.'
      expect(screen.getByText(message)).toBeInTheDocument()
      expect(roleOf(message)).toBe('status')
    })

    it('says nothing when there was no session to begin with', () => {
      openWithSession({ status: 'anonymous' })

      expect(screen.queryByText(/sesión/, { selector: '[role] span' })).not.toBeInTheDocument()
    })

    it('says the session expired when the backend reports it on arrival', async () => {
      server.use(authHandlers.sessionExpired())

      renderRoutes(routes, '/acceso')

      expect(
        await screen.findByText('Tu sesión ha caducado. Vuelve a entrar para seguir.'),
      ).toBeInTheDocument()
    })
  })
})
