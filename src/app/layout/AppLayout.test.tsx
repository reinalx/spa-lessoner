import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { metricsHandlers } from '@/features/metrics'
import { practiceHandlers } from '@/features/practice'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from '../router'

async function renderAt(path: string) {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    practiceHandlers.noReminder(),
    metricsHandlers.summary(),
    metricsHandlers.noEvolution(),
    metricsHandlers.noErrorsByTag(),
  )
  const view = renderRoutes(routes, path)
  await screen.findByRole('navigation', { name: 'Principal' })
  return view
}

describe('AppLayout', () => {
  it('shows the four sections in the main navigation', async () => {
    await renderAt('/')

    const navigation = screen.getByRole('navigation', { name: 'Principal' })
    expect(
      within(navigation)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Registros', 'Clases', 'Tests', 'Métricas'])
  })

  it.each(['mobile', 'desktop'] as const)(
    'mounts the brand actions, navigation and log out once, together in the sidebar, on %s',
    async (viewport) => {
      setViewport(viewport)
      await renderAt('/')

      expect(screen.getAllByRole('navigation', { name: 'Principal' })).toHaveLength(1)
      const sidebar = screen.getByRole('navigation', { name: 'Principal' }).parentElement
      if (!sidebar) throw new Error('The navigation is not in a sidebar')
      expect(screen.getAllByRole('button', { name: 'Nueva entrada' })).toHaveLength(1)
      expect(screen.getAllByRole('button', { name: 'Cerrar sesión' })).toHaveLength(1)
      expect(within(sidebar).getByRole('button', { name: 'Nueva entrada' })).toBeInTheDocument()
      expect(within(sidebar).getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
      expect(within(sidebar).queryByRole('main')).not.toBeInTheDocument()
      expect(within(sidebar).queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    },
  )

  it('marks the current section and shows its title in the top bar', async () => {
    await renderAt('/metricas')

    expect(screen.getByRole('link', { name: 'Métricas' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Registros' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument()
  })

  it.each(['mobile', 'desktop'] as const)('marks Tests on %s', async (viewport) => {
    setViewport(viewport)
    await renderAt('/tests')

    expect(screen.getByRole('link', { name: 'Tests' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Registros' })).not.toHaveAttribute('aria-current')
  })

  it('only marks Registros on the root, so that a subroute marks its own section', async () => {
    await renderAt('/clases')

    expect(screen.getByRole('link', { name: 'Clases' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Registros' })).not.toHaveAttribute('aria-current')
  })

  it.each([
    ['/', 'Registros'],
    ['/clases', 'Clases'],
    ['/metricas', 'Métricas'],
  ])('offers to log out from %s', async (path, title) => {
    await renderAt(path)

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Más opciones' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
  })

  it('only has the account menu items while the menu is open', async () => {
    await renderAt('/')
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))

    expect(screen.getByRole('menuitem', { name: /Cerrar sesión/ })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  it('offers Ajustes, a separator and then Cerrar sesión in the account menu, starting on Ajustes', async () => {
    await renderAt('/')

    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))

    const menu = screen.getByRole('menu', { name: 'Más opciones' })
    expect(Array.from(menu.children).map((child) => child.getAttribute('role'))).toEqual([
      'menuitem',
      'separator',
      'menuitem',
    ])
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Ajustes', 'Cerrar sesión Solo en este dispositivo'])
    expect(within(menu).getByRole('menuitem', { name: 'Ajustes' })).toHaveFocus()
  })

  it('closes the account menu and opens Ajustes from it', async () => {
    const { router } = await renderAt('/metricas')
    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))

    await userEvent.click(screen.getByRole('menuitem', { name: 'Ajustes' }))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/ajustes')
    expect(screen.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeInTheDocument()
  })

  it('marks no main section inside Ajustes and its sections', async () => {
    setViewport('desktop')

    await renderAt('/ajustes/etiquetas')

    const navigation = screen.getByRole('navigation', { name: 'Principal' })
    expect(within(navigation).queryByRole('link', { current: 'page' })).not.toBeInTheDocument()
  })

  it('puts Ajustes above Cerrar sesión in the side menu and marks it inside Ajustes on desktop', async () => {
    setViewport('desktop')

    await renderAt('/ajustes/etiquetas')

    const logOut = screen.getByRole('button', { name: 'Cerrar sesión' })
    const sideMenu = logOut.parentElement
    if (!sideMenu) throw new Error('Cerrar sesión is not in the side menu')
    const settings = within(sideMenu).getByRole('link', { name: 'Ajustes' })
    expect(settings).toHaveAttribute('aria-current', 'page')
    expect(settings.compareDocumentPosition(logOut)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('does not mark Ajustes in the side menu outside it', async () => {
    setViewport('desktop')

    await renderAt('/metricas')

    expect(screen.getByRole('link', { name: 'Ajustes' })).not.toHaveAttribute('aria-current')
  })

  it.each(['/', '/clases', '/metricas'])(
    'offers to write a new entry from %s without leaving it',
    async (path) => {
      const { router } = await renderAt(path)

      await userEvent.click(screen.getByRole('button', { name: 'Nueva entrada' }))

      const dialog = screen.getByRole('dialog', { name: 'Nueva entrada' })
      expect(within(dialog).getByLabelText('Lo que dije')).toHaveFocus()
      expect(router.state.location.pathname).toBe(path)
    },
  )

  it('does not offer to write a new entry on the access screen', async () => {
    server.use(authHandlers.signedOut())
    renderRoutes(routes, '/acceso')
    await screen.findByRole('heading', { name: 'Entra en tu cuaderno' })

    expect(screen.queryByRole('button', { name: 'Nueva entrada' })).not.toBeInTheDocument()
  })

  it('opens the new entry form with N without leaving the screen', async () => {
    const { router } = await renderAt('/metricas')

    await userEvent.keyboard('n')

    const dialog = screen.getByRole('dialog', { name: 'Nueva entrada' })
    expect(within(dialog).getByLabelText('Lo que dije')).toHaveValue('')
    expect(within(dialog).getByLabelText('Lo que dije')).toHaveFocus()
    expect(router.state.location.pathname).toBe('/metricas')
  })

  it('does not open the new entry form with N while the options menu is open', async () => {
    await renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))

    await userEvent.keyboard('n')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
