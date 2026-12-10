import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
import { ActiveClassNotice } from './ActiveClassNotice'

const DETAIL = 'Entra en la media cuando la termines'

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-10T10:00:00Z') })
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

function startedAgo(minutes: number) {
  return classSession({ startedAt: new Date(Date.now() - minutes * 60_000).toISOString() })
}

function renderNotice() {
  return renderRoutes([{ path: '/', element: <ActiveClassNotice detail={DETAIL} /> }], '/')
}

describe('ActiveClassNotice', () => {
  it('shows the class in progress with its own detail instead of the counts', async () => {
    server.use(classSessionHandlers.active(startedAgo(42)))

    renderNotice()

    const link = await screen.findByRole('link', { name: /Ver clase/ })
    expect(link).toHaveTextContent('Clase en curso · 00:42')
    expect(link).toHaveTextContent(DETAIL)
    expect(link).toHaveAttribute('href', '/clases/en-curso')
  })

  it('paints nothing without a class in progress', async () => {
    server.use(classSessionHandlers.none())

    const { queryClient } = renderNotice()

    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0)
    })
    expect(screen.queryByText(DETAIL)).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('still asks about a forgotten class', async () => {
    server.use(classSessionHandlers.active(startedAgo(5 * 60)))

    renderNotice()

    expect(await screen.findByText('¿Sigues en clase?')).toBeInTheDocument()
  })
})
