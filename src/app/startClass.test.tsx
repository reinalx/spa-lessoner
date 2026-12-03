import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers } from '@/features/entries'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

beforeEach(() => {
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    tagsHandlers.list(),
    entriesHandlers.pendingCount(0),
    entriesHandlers.listEmpty(),
  )
})

describe('where «Empezar clase» is offered', () => {
  it('is not above Registros on mobile', async () => {
    setViewport('mobile')
    const { queryClient } = renderRoutes(routes, '/')

    await screen.findByRole('navigation', { name: 'Principal' })
    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0)
    })
    expect(screen.queryByRole('button', { name: /Empezar clase/ })).not.toBeInTheDocument()
  })

  it('is on top of Clases on mobile and opens the sheet', async () => {
    setViewport('mobile')
    renderRoutes(routes, '/clases')

    await userEvent.click(await screen.findByRole('button', { name: 'Empezar clase' }))

    expect(screen.getByRole('dialog', { name: 'Empezar clase' })).toBeInTheDocument()
  })

  it('is under «Nueva entrada» in the sidebar on desktop, without a description', async () => {
    setViewport('desktop')
    renderRoutes(routes, '/')

    const start = await screen.findByRole('button', { name: 'Empezar clase' })
    const add = screen.getByRole('button', { name: 'Nueva entrada' })
    expect(start).toHaveTextContent(/^Empezar clase$/)
    expect(add.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(
      start.compareDocumentPosition(screen.getByRole('navigation', { name: 'Principal' })) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(
      within(screen.getByRole('main')).queryByRole('button', { name: /Empezar clase/ }),
    ).not.toBeInTheDocument()
  })
})
