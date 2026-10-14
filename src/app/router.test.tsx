import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

describe('routes', () => {
  it('takes /metricas to the access screen when there is no session', async () => {
    server.use(authHandlers.signedOut())

    const { router } = renderRoutes(routes, '/metricas')

    expect(await screen.findByRole('heading', { name: 'Entra en tu cuaderno' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/acceso')
    expect(screen.queryByRole('navigation', { name: 'Principal' })).not.toBeInTheDocument()
  })

  it('logs out from the menu on mobile and leaves no private screen behind', async () => {
    server.use(authHandlers.signedIn(), authHandlers.logOutAccepted(), classSessionHandlers.none())
    const queryClient = createTestQueryClient()
    const { router } = renderRoutes(routes, '/etiquetas', { queryClient })
    await screen.findByRole('heading', { level: 1, name: 'Etiquetas' })
    queryClient.setQueryData(['tags'], ['private'])

    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))
    await userEvent.click(screen.getByRole('menuitem', { name: /Cerrar sesión/ }))

    expect(await screen.findByText('Has cerrado sesión en este dispositivo.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/acceso')
    expect(queryClient.getQueryData(['tags'])).toBeUndefined()

    await act(() => router.navigate(-1))

    expect(await screen.findByRole('heading', { name: 'Entra en tu cuaderno' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Etiquetas' })).not.toBeInTheDocument()
  })

  it('logs out from the side menu on desktop', async () => {
    server.use(authHandlers.signedIn(), authHandlers.logOutAccepted(), classSessionHandlers.none())
    renderRoutes(routes, '/')
    await screen.findByRole('heading', { level: 1, name: 'Registros' })

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByText('Has cerrado sesión en este dispositivo.')).toBeInTheDocument()
  })
})
