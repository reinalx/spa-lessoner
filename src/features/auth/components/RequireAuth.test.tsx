import { onlineManager } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { afterEach, describe, expect, it } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { authHandlers } from '../testing/authHandlers'
import { sessionQueryKey } from '../model/session'
import { RequireAuth } from './RequireAuth'

const routes = [
  { path: 'acceso', element: <p>Pantalla de acceso</p> },
  { element: <RequireAuth />, children: [{ path: 'privada', element: <p>Contenido privado</p> }] },
]

describe('RequireAuth', () => {
  afterEach(() => {
    onlineManager.setOnline(true)
  })

  it('shows the splash screen and nothing private while the session is checked', async () => {
    server.use(http.get('/api/auth/me', () => new Promise(() => undefined)))

    renderRoutes(routes, '/privada')

    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
    expect(await screen.findByRole('status', { name: 'Cargando Lessoner' })).toBeInTheDocument()
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
  })

  it('shows the private route when the session is valid', async () => {
    server.use(authHandlers.signedIn())

    renderRoutes(routes, '/privada')

    expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
  })

  it('replaces the entry with the access screen when there is no session', async () => {
    server.use(authHandlers.signedOut())

    const { router, queryClient } = renderRoutes(routes, '/privada')

    expect(await screen.findByText('Pantalla de acceso')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/acceso')
    expect(router.state.historyAction).toBe('REPLACE')
    expect(queryClient.getQueryData(sessionQueryKey)).toEqual({ status: 'anonymous' })
  })

  it('remembers that the session expired', async () => {
    server.use(authHandlers.sessionExpired())

    const { queryClient } = renderRoutes(routes, '/privada')

    expect(await screen.findByText('Pantalla de acceso')).toBeInTheDocument()
    expect(queryClient.getQueryData(sessionQueryKey)).toEqual({
      status: 'anonymous',
      endedBy: 'expiry',
    })
  })

  it('warns that there is no connection and continues when it comes back', async () => {
    onlineManager.setOnline(false)
    server.use(authHandlers.signedIn())

    renderRoutes(routes, '/privada')

    expect(
      await screen.findByText('No hay conexión. Comprueba tu red y vuelve a intentarlo.'),
    ).toBeInTheDocument()

    onlineManager.setOnline(true)

    expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
  })

  it('offers to retry when the session cannot be checked', async () => {
    server.use(authHandlers.sessionUnavailable())
    renderRoutes(routes, '/privada')

    expect(await screen.findByText('No se ha podido comprobar tu sesión.')).toBeInTheDocument()

    server.use(authHandlers.signedIn())
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Contenido privado')).toBeInTheDocument()
  })
})
