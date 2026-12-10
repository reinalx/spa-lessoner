import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { Icon, Menu } from '@/shared/ui'
import { LoginPage } from '../pages/LoginPage'
import { authHandlers } from '../testing/authHandlers'
import { LogoutButton } from './LogoutButton'
import { LogoutMenuItem } from './LogoutMenuItem'
import { RequireAuth } from './RequireAuth'

function PrivateScreen() {
  return (
    <>
      <h1>Etiquetas</h1>
      <Menu label="Más opciones" icon={<Icon name="more" />}>
        {(close) => <LogoutMenuItem onFailure={close} />}
      </Menu>
      <LogoutButton />
    </>
  )
}

const routes = [
  { path: 'acceso', element: <LoginPage /> },
  { element: <RequireAuth />, children: [{ path: 'etiquetas', element: <PrivateScreen /> }] },
]

async function openPrivateScreen() {
  server.use(authHandlers.signedIn())
  const queryClient = createTestQueryClient()
  const view = renderRoutes(routes, '/etiquetas', { queryClient })
  await screen.findByRole('heading', { name: 'Etiquetas' })
  queryClient.setQueryData(['tags'], ['private'])
  return { ...view, user: userEvent.setup() }
}

async function chooseLogoutInMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Más opciones' }))
  await user.click(screen.getByRole('menuitem', { name: /Cerrar sesión/ }))
}

describe('LogoutMenuItem (H9-Menu-movil)', () => {
  it('offers to log out only on this device', async () => {
    const { user } = await openPrivateScreen()

    await user.click(screen.getByRole('button', { name: 'Más opciones' }))

    expect(
      screen.getByRole('menuitem', { name: 'Cerrar sesión Solo en este dispositivo' }),
    ).toBeVisible()
  })

  it('goes to the access screen with the closed-session notice and no private data', async () => {
    const { user, queryClient, router } = await openPrivateScreen()
    server.use(authHandlers.logOutAccepted())

    await chooseLogoutInMenu(user)

    expect(await screen.findByText('Has cerrado sesión en este dispositivo.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/acceso')
    expect(screen.queryByRole('heading', { name: 'Etiquetas' })).not.toBeInTheDocument()
    await waitFor(() => {
      expect(queryClient.getQueryData(['tags'])).toBeUndefined()
    })
  })

  it('is disabled while it waits for the backend', async () => {
    const { user } = await openPrivateScreen()
    server.use(http.post('/api/auth/logout', () => delay('infinite')))

    await chooseLogoutInMenu(user)

    expect(screen.getByRole('menuitem', { name: /Cerrar sesión/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('warns with a toast and stays on the screen when it fails', async () => {
    const { user, router } = await openPrivateScreen()
    server.use(authHandlers.logOutRejected())

    await chooseLogoutInMenu(user)

    expect(
      await screen.findByText(
        'No se ha podido cerrar la sesión. Comprueba tu conexión e inténtalo de nuevo.',
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/etiquetas')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})

describe('LogoutButton (H9-Menu-escritorio)', () => {
  it('goes to the access screen with the closed-session notice', async () => {
    const { user, router } = await openPrivateScreen()
    server.use(authHandlers.logOutAccepted())

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByText('Has cerrado sesión en este dispositivo.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/acceso')
  })

  it('is disabled while it waits for the backend', async () => {
    const { user } = await openPrivateScreen()
    server.use(http.post('/api/auth/logout', () => delay('infinite')))

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
  })

  it('warns with a toast and stays on the screen when it fails', async () => {
    const { user, router } = await openPrivateScreen()
    server.use(authHandlers.logOutRejected())

    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))

    expect(
      await screen.findByText(
        'No se ha podido cerrar la sesión. Comprueba tu conexión e inténtalo de nuevo.',
      ),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/etiquetas')
  })
})
