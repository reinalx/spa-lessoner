import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { newTag, tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

type User = ReturnType<typeof userEvent.setup>

beforeEach(() => {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    entriesHandlers.pendingCount(0),
    entriesHandlers.list(() => []),
    tagsHandlers.list([newTag('Artículos', 9)]),
    tagsHandlers.listDeleted(),
  )
})

async function openSettingsFromMenu(user: User) {
  await user.click(await screen.findByRole('button', { name: 'Más opciones' }))
  await user.click(screen.getByRole('menuitem', { name: 'Ajustes' }))
  await screen.findByRole('heading', { level: 1, name: 'Ajustes' })
}

const openTags = (user: User) => user.click(screen.getByRole('link', { name: /^Etiquetas/ }))

describe('Ajustes', () => {
  it('goes back to the screen it was opened from', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/clases')
    await openSettingsFromMenu(user)

    await user.click(screen.getByRole('link', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/clases')
    expect(await screen.findByRole('heading', { level: 1, name: 'Clases' })).toBeInTheDocument()
  })

  it('goes back to the filtered Registros through Etiquetas', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/?tipo=error')
    await openSettingsFromMenu(user)
    await openTags(user)
    await screen.findByRole('heading', { level: 1, name: 'Etiquetas' })

    await user.click(screen.getByRole('link', { name: 'Volver a Ajustes' }))
    expect(router.state.location.pathname).toBe('/ajustes')
    await user.click(screen.getByRole('link', { name: 'Volver' }))

    expect(router.state.location.pathname + router.state.location.search).toBe('/?tipo=error')
  })

  it('does not leave Ajustes ahead in the history when going back', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/metricas')
    await openSettingsFromMenu(user)
    await user.click(screen.getByRole('link', { name: 'Volver' }))

    await act(() => router.navigate(-1))

    expect(router.state.location.pathname).not.toBe('/ajustes')
  })

  it('goes back to Registros, replacing the entry, when it is opened directly', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/ajustes')

    await user.click(await screen.findByRole('link', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe('/')
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('goes back to Ajustes, replacing the entry, when Etiquetas is opened directly', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/ajustes/etiquetas')

    await user.click(await screen.findByRole('link', { name: 'Volver a Ajustes' }))

    expect(router.state.location.pathname).toBe('/ajustes')
    expect(router.state.historyAction).toBe('REPLACE')
  })

  it('still goes back with the history after opening and closing the new tag sheet', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/clases')
    await openSettingsFromMenu(user)
    await openTags(user)
    await user.click(await screen.findByRole('button', { name: 'Nueva' }))
    await user.click(await screen.findByRole('button', { name: 'Cerrar' }))

    await user.click(screen.getByRole('link', { name: 'Volver a Ajustes' }))

    expect(router.state.location.pathname).toBe('/ajustes')
    expect(router.state.historyAction).toBe('POP')
  })

  it('shows no back link on desktop, where the side menu is always there', async () => {
    setViewport('desktop')
    renderRoutes(routes, '/ajustes')

    await screen.findByRole('heading', { level: 1, name: 'Ajustes' })

    expect(screen.queryByRole('link', { name: 'Volver' })).not.toBeInTheDocument()
  })

  it('opens Ajustes from the side menu on desktop and goes back to Ajustes from Etiquetas', async () => {
    setViewport('desktop')
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/clases')
    await user.click(await screen.findByRole('link', { name: 'Ajustes' }))
    await openTags(user)
    await screen.findByRole('heading', { level: 1, name: 'Etiquetas' })

    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Ajustes' }))
    await screen.findByRole('heading', { level: 1, name: 'Ajustes' })

    expect(router.state.location.pathname).toBe('/ajustes')
  })
})
