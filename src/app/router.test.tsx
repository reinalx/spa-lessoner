import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import type { RouteObject } from 'react-router'
import { describe, expect, it } from 'vitest'
import { authHandlers, RequireAuth } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { createTestQueryClient, renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { AppLayout } from './layout/AppLayout'
import { EntryAction } from './layout/EntryAction'
import { routes } from './router'

function isElementOf(route: RouteObject, component: unknown) {
  return isValidElement(route.element) && route.element.type === component
}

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
    await waitFor(() => {
      expect(queryClient.getQueryData(['tags'])).toBeUndefined()
    })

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

  it('keeps every private route inside the layout that offers to add an entry', () => {
    const privateRoutes = routes.filter((route) => route.path !== 'acceso')

    expect(privateRoutes.length).toBeGreaterThan(0)
    for (const guard of privateRoutes) {
      expect(isElementOf(guard, RequireAuth)).toBe(true)
      expect(guard.children?.length).toBeGreaterThan(0)
      for (const layout of guard.children ?? []) {
        expect(isElementOf(layout, AppLayout)).toBe(true)
        const { primaryAction } = (layout.element as ReactElement<{ primaryAction: unknown }>).props
        const actions = isValidElement<{ children?: ReactNode }>(primaryAction)
          ? Children.toArray(primaryAction.props.children)
          : []
        expect(
          actions.some((action) => isValidElement(action) && action.type === EntryAction),
        ).toBe(true)
      }
    }
  })
})
