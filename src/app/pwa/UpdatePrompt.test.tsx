import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/shared/ui'
import { UpdatePrompt } from './UpdatePrompt'

const serviceWorker = vi.hoisted(() => ({
  needRefresh: false,
  updateServiceWorker: vi.fn(() => Promise.resolve()),
}))

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [serviceWorker.needRefresh, vi.fn()],
    offlineReady: [false, vi.fn()],
    updateServiceWorker: serviceWorker.updateServiceWorker,
  }),
}))

function renderPrompt() {
  render(
    <ToastProvider>
      <UpdatePrompt />
    </ToastProvider>,
  )
}

describe('UpdatePrompt', () => {
  beforeEach(() => {
    serviceWorker.updateServiceWorker.mockClear()
  })

  it('stays silent while the app is up to date', () => {
    serviceWorker.needRefresh = false
    renderPrompt()

    expect(screen.queryByRole('button', { name: 'Actualizar' })).not.toBeInTheDocument()
  })

  it('offers the new version and updates on demand', async () => {
    serviceWorker.needRefresh = true
    renderPrompt()

    expect(screen.getByRole('status')).toHaveTextContent('Hay una versión nueva de Lessoner')
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }))

    expect(serviceWorker.updateServiceWorker).toHaveBeenCalledOnce()
  })
})
