import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { tagsHandlers } from '@/features/tags'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { entry } from '../testing/entriesHandlers'
import { CompletePendingSheet } from './CompletePendingSheet'

function open(props: Partial<Parameters<typeof CompletePendingSheet>[0]> = {}) {
  const first = entry({ originalText: 'I have 30 years.', occurredAt: '2026-10-08T20:02:00' })
  const second = entry({ originalText: 'He go home.', occurredAt: '2026-10-09T20:02:00' })
  server.use(tagsHandlers.list())
  renderWithProviders(
    <CompletePendingSheet
      entries={[second, first]}
      onSaved={vi.fn()}
      onClose={vi.fn()}
      closeLabel="Cerrar"
      {...props}
    />,
  )
  return { first, second }
}

describe('CompletePendingSheet', () => {
  it('starts with the oldest and counts all of them', () => {
    open()

    expect(screen.getByText('1 de 2')).toBeInTheDocument()
    expect(screen.getByText('I have 30 years.')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Pendiente' })).toBeInTheDocument()
  })

  it('shows the stamp instead of the pending badge and the time', () => {
    open({ stamp: () => <span>Clase con Sarah · mar 13 oct · 18:35</span> })

    expect(screen.getByText('Clase con Sarah · mar 13 oct · 18:35')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Pendiente' })).not.toBeInTheDocument()
  })

  it('skips to the next one and uses the given close label', async () => {
    open({ closeLabel: 'Cerrar y volver al resumen' })

    await userEvent.click(screen.getByRole('button', { name: 'Saltar' }))

    expect(screen.getByText('2 de 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar y volver al resumen' })).toBeInTheDocument()
  })
})
