import { QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { tagNamed } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { createTestQueryClient } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { useErrorsByTag } from '../hooks/useErrorsByTag'
import {
  metricsHandlers,
  NO_ERRORS_EITHER,
  NO_ERRORS_NOW,
  NO_TAG_COMPARISON,
} from '../testing/metricsHandlers'
import { ErrorsByTagSection } from './ErrorsByTagSection'

const PERIOD = { from: '2026-12-01', to: '2026-12-10' }
const COMPARISON = { from: '2026-11-01', to: '2026-11-10' }
const QUERY = {
  ...PERIOD,
  compareFrom: COMPARISON.from,
  compareTo: COMPARISON.to,
  timeZone: 'Europe/Madrid',
}

const onOpenEntries = vi.fn()

function Subject() {
  return (
    <ErrorsByTagSection
      query={useErrorsByTag(QUERY)}
      today="2026-12-10"
      period={PERIOD}
      comparison={COMPARISON}
      onOpenEntries={onOpenEntries}
    />
  )
}

function renderSection() {
  const queryClient = createTestQueryClient()
  render(<Subject />, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    ),
  })
}

const ranking = async () => {
  const title = await screen.findByRole('heading', { name: 'Todas las etiquetas' })
  const card = title.parentElement?.parentElement
  if (!card) throw new Error('The ranking has no card')
  return within(card)
}

beforeEach(() => {
  setViewport('mobile')
  onOpenEntries.mockReset()
  server.use(metricsHandlers.errorsByTag())
})

describe('ErrorsByTagSection', () => {
  it('shows a skeleton while the errors load', async () => {
    renderSection()

    expect(
      screen.getByRole('status', { name: 'Cargando los errores por tipo' }),
    ).toBeInTheDocument()
    await ranking()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows six rows and unfolds the rest', async () => {
    const user = userEvent.setup()
    renderSection()
    const rows = await ranking()
    expect(rows.getAllByRole('link')).toHaveLength(6)

    const button = rows.getByRole('button', { name: 'Ver las 10 etiquetas' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await user.click(button)

    expect(rows.getAllByRole('link')).toHaveLength(10)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveAccessibleName('Ver menos')
    await user.click(button)
    expect(rows.getAllByRole('link')).toHaveLength(6)
  })

  it('shows every row on desktop, without the button', async () => {
    setViewport('desktop')
    renderSection()
    const rows = await ranking()

    expect(rows.getAllByRole('link')).toHaveLength(10)
    expect(rows.queryByRole('button')).not.toBeInTheDocument()
  })

  it('opens the entries of a tag, and of «Sin etiqueta», as errors of the period', async () => {
    const user = userEvent.setup()
    renderSection()
    const rows = await ranking()
    const period = expect.objectContaining(PERIOD) as unknown

    await user.click(
      screen.getByRole('link', { name: 'Preposiciones: de 9 a 3 errores. Ver sus registros' }),
    )
    expect(onOpenEntries).toHaveBeenLastCalledWith(period, {
      type: 'ERROR',
      tagIds: [tagNamed('Preposiciones').id],
    })

    await user.click(rows.getByRole('button', { name: 'Ver las 10 etiquetas' }))
    await user.click(rows.getByRole('link', { name: /^Sin etiqueta:/ }))
    expect(onOpenEntries).toHaveBeenLastCalledWith(period, { type: 'ERROR', tagIds: ['none'] })

    await user.click(screen.getByRole('link', { name: /^1\.º Tiempos verbales/ }))
    expect(onOpenEntries).toHaveBeenLastCalledWith(period, {
      type: 'ERROR',
      tagIds: [tagNamed('Tiempos verbales').id],
    })
  })

  it('leaves out verdicts and improvements without a comparison', async () => {
    server.use(metricsHandlers.errorsByTag(NO_TAG_COMPARISON))
    renderSection()
    const rows = await ranking()

    expect(rows.queryByText(/^(Sube|Baja|Estable|Nueva)$/)).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Lo que he mejorado' })).not.toBeInTheDocument()
    expect(screen.getByText('Errores por etiqueta · 1–10 dic')).toBeInTheDocument()
  })

  it('says no tag has improved', async () => {
    server.use(metricsHandlers.errorsByTag({ mostImproved: [] }))
    renderSection()

    expect(
      await screen.findByText('Ninguna etiqueta ha bajado frente a 1–10 nov.'),
    ).toBeInTheDocument()
  })

  it('shows the card without errors and what has improved', async () => {
    server.use(metricsHandlers.errorsByTag(NO_ERRORS_NOW))
    renderSection()

    expect(await screen.findByText('Ningún error en este periodo')).toBeInTheDocument()
    expect(screen.getByText('En 1–10 nov apuntaste 19.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Lo que he mejorado' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Dónde más fallo' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Todas las etiquetas' })).not.toBeInTheDocument()
  })

  it('shows only the card when neither period has errors', async () => {
    server.use(metricsHandlers.errorsByTag(NO_ERRORS_EITHER))
    renderSection()

    expect(await screen.findByText('Sin errores en este periodo')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument()
    expect(screen.queryByText(/apuntaste/)).not.toBeInTheDocument()
  })

  it('fails with the periods named and asks again on Reintentar', async () => {
    server.use(metricsHandlers.errorsByTagError())
    const user = userEvent.setup()
    renderSection()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido cargar tus errores por tipo.',
    )
    expect(
      screen.getByText('Errores por etiqueta · 1–10 dic frente a 1–10 nov'),
    ).toBeInTheDocument()

    server.use(metricsHandlers.errorsByTag())
    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('heading', { name: 'Dónde más fallo' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
