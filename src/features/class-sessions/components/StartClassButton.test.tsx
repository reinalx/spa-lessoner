import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { classSession, classSessionHandlers } from '../testing/classSessionHandlers'
import { StartClassButton } from './StartClassButton'

function renderButton(on: 'desktop' | 'mobile') {
  return renderRoutes([{ path: '/', element: <StartClassButton on={on} /> }], '/')
}

describe('StartClassButton', () => {
  it('opens the sheet on mobile, without a description', async () => {
    server.use(classSessionHandlers.none())
    renderButton('mobile')

    const button = await screen.findByRole('button', { name: 'Empezar clase' })
    expect(button).toHaveTextContent(/^Empezar clase$/)
    await userEvent.click(button)

    expect(screen.getByRole('dialog', { name: 'Empezar clase' })).toBeInTheDocument()
  })

  it('is offered when the class in progress cannot be asked', async () => {
    server.use(classSessionHandlers.activeUnavailable())
    renderButton('mobile')

    expect(await screen.findByRole('button', { name: 'Empezar clase' })).toBeInTheDocument()
  })

  it('is not offered while a class is in progress', async () => {
    server.use(classSessionHandlers.active(classSession()))
    const { queryClient } = renderButton('mobile')

    await waitFor(() => {
      expect(queryClient.isFetching()).toBe(0)
    })
    expect(screen.queryByRole('button', { name: 'Empezar clase' })).not.toBeInTheDocument()
  })

  it('shows only where it belongs', async () => {
    setViewport('desktop')
    server.use(classSessionHandlers.none())
    renderButton('mobile')
    renderButton('desktop')

    expect(await screen.findAllByRole('button', { name: 'Empezar clase' })).toHaveLength(1)
  })
})
