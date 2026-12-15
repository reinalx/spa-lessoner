import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import {
  ACTIVE_CLASS_SESSION_PATH,
  classSession,
  classSessionEntries,
  classSessionHandlers,
} from '@/features/class-sessions'
import { entry } from '@/features/entries'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

const session = classSession({ title: 'Clase con Sarah' })

function inProgress(count = 4) {
  const entries = Array.from({ length: count }, () => entry({ classSessionId: session.id }))
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.active(session),
    classSessionHandlers.entries(session.id, classSessionEntries(entries)),
  )
}

describe('the class in progress inside the app', () => {
  it('marks Clases and hides both the indicator and the top bar of the layout on its screen', async () => {
    inProgress()

    renderRoutes(routes, ACTIVE_CLASS_SESSION_PATH)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Clases' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Registros' })).not.toHaveAttribute('aria-current')
    expect(screen.queryByRole('link', { name: /Ver clase/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/^Clase en curso ·/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: 'Más opciones' })).toHaveLength(1)
  })

  it('offers Ajustes above Cerrar sesión in its menu and comes back to the class from it', async () => {
    inProgress()
    const { router } = renderRoutes(routes, ACTIVE_CLASS_SESSION_PATH)
    await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' })

    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))

    const names = screen.getAllByRole('menuitem').map((item) => item.textContent)
    expect(names.indexOf('Ajustes')).toBeGreaterThanOrEqual(0)
    expect(names.indexOf('Ajustes')).toBeLessThan(
      names.findIndex((name) => name.startsWith('Cerrar sesión')),
    )

    await userEvent.click(screen.getByRole('menuitem', { name: 'Ajustes' }))
    await userEvent.click(await screen.findByRole('link', { name: 'Volver' }))

    expect(router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
  })

  it('keeps the indicator on the other screens and takes to the class from it', async () => {
    inProgress()

    const { router } = renderRoutes(routes, '/')

    expect(await screen.findByText('4 errores · 0 mejoras')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: /Ver clase/ }))

    expect(router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Clase con Sarah' }),
    ).toBeInTheDocument()
  })

  it('shows the fixed class field in the new entry form from any screen', async () => {
    inProgress()
    renderRoutes(routes, '/')
    await screen.findByText('4 errores · 0 mejoras')

    await userEvent.click(screen.getByRole('button', { name: 'Nueva entrada' }))

    const dialog = screen.getByRole('dialog', { name: 'Nueva entrada' })
    expect(within(dialog).getByText('Clase con Sarah')).toBeInTheDocument()
    expect(within(dialog).getByText('En curso')).toBeInTheDocument()
  })

  it('does not show the class field without a class in progress', async () => {
    setViewport('desktop')
    server.use(authHandlers.signedIn(), classSessionHandlers.none())
    renderRoutes(routes, '/')
    await screen.findByRole('button', { name: /Empezar clase/ })

    await userEvent.click(screen.getByRole('button', { name: 'Nueva entrada' }))

    expect(
      within(screen.getByRole('dialog', { name: 'Nueva entrada' })).queryByText('En curso'),
    ).not.toBeInTheDocument()
  })

  it('counts an entry saved from another screen in the indicator and on the class screen', async () => {
    inProgress()
    const saved = entry({
      originalText: 'Everybody were happy.',
      correctedText: 'Everybody was happy.',
      classSessionId: session.id,
    })
    let stored = classSessionEntries(Array.from({ length: 4 }, () => entry()))
    server.use(
      http.get('/api/class-sessions/:id/entries', () => HttpResponse.json(stored)),
      http.post('/api/entries', () => {
        stored = classSessionEntries([saved, ...stored.entries])
        return HttpResponse.json(saved, { status: 201 })
      }),
    )
    const { router } = renderRoutes(routes, '/')
    await screen.findByText('4 errores · 0 mejoras')
    await userEvent.click(screen.getByRole('button', { name: 'Nueva entrada' }))
    await userEvent.type(screen.getByLabelText('Lo que dije'), 'Everybody were happy.')
    await userEvent.type(screen.getByLabelText('Cómo se dice'), 'Everybody was happy.')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByText('5 errores · 0 mejoras')).toBeInTheDocument()
    expect(
      await screen.findByText('Guardada en la clase. Ya puedes apuntar la siguiente.'),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    await userEvent.click(screen.getByRole('link', { name: /Ver clase/ }))

    expect(router.state.location.pathname).toBe(ACTIVE_CLASS_SESSION_PATH)
    expect(await screen.findByRole('group', { name: '5 errores' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')[0]).toHaveTextContent('Everybody were happy.')
  })

  it('shows the entry first behind the sheet when it is saved on the class screen on a phone', async () => {
    setViewport('mobile')
    inProgress()
    const saved = entry({
      originalText: 'Everybody were happy.',
      correctedText: 'Everybody was happy.',
      classSessionId: session.id,
    })
    let stored = classSessionEntries(Array.from({ length: 4 }, () => entry()))
    server.use(
      http.get('/api/class-sessions/:id/entries', () => HttpResponse.json(stored)),
      http.post('/api/entries', () => {
        stored = classSessionEntries([saved, ...stored.entries])
        return HttpResponse.json(saved, { status: 201 })
      }),
    )
    renderRoutes(routes, ACTIVE_CLASS_SESSION_PATH)
    await screen.findByRole('group', { name: '4 errores' })

    await userEvent.click(screen.getByRole('button', { name: 'Nueva entrada' }))
    await userEvent.type(screen.getByLabelText('Lo que dije'), 'Everybody were happy.')
    await userEvent.type(screen.getByLabelText('Cómo se dice'), 'Everybody was happy.')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(await screen.findByRole('group', { name: '5 errores' })).toBeInTheDocument()
    const [first] = screen.getAllByRole('article', { hidden: true })
    expect(first).toHaveTextContent('Everybody were happy.')
    expect(first?.className).toMatch(/highlighted/)
  })
})
