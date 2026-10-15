import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { classSession, classSessionOverview } from '../testing/classSessionHandlers'
import { ClassSessionCard } from './ClassSessionCard'

const thursday = new Date(2026, 9, 8, 18, 0).toISOString()

function renderCard(overrides: Parameters<typeof classSessionOverview>[0], title: string | null) {
  const overview = classSessionOverview({
    session: classSession({ title, startedAt: thursday }),
    ...overrides,
  })
  renderRoutes([{ path: '/', element: <ClassSessionCard overview={overview} /> }], '/')
  return overview
}

describe('ClassSessionCard', () => {
  it('shows the title, when the class was and how long it lasted, and what there is to say about it', () => {
    renderCard(
      { durationMinutes: 65, entryCount: 7, errorCount: 5, improvementCount: 0, pendingCount: 2 },
      'Clase con Sarah',
    )

    expect(screen.getByRole('heading', { name: 'Clase con Sarah' })).toBeInTheDocument()
    expect(screen.getByText('jue 8 oct · 18:00 · 1 h 05 min')).toBeInTheDocument()
    const badges = screen.getByRole('list')
    expect(
      within(badges)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['5 errores', '2 pendientes'])
    expect(screen.queryByText(/mejora/)).not.toBeInTheDocument()
    expect(screen.queryByText('Sin errores')).not.toBeInTheDocument()
  })

  it('names a class without a title after its day', () => {
    renderCard({}, null)

    expect(screen.getByRole('heading', { name: 'Clase del jue 8 oct' })).toBeInTheDocument()
  })

  it('shows only "Sin errores" for a class without entries', () => {
    renderCard({ entryCount: 0 }, 'Clase con Sarah')

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Sin errores'])
  })

  it('shows the improvements of the class when it has them', () => {
    renderCard({ entryCount: 3, errorCount: 2, improvementCount: 1 }, 'Clase con Sarah')

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '2 errores',
      '1 mejora',
    ])
  })

  it('links the whole card to the class, named after its title', () => {
    const overview = renderCard({}, 'Clase con Sarah')

    expect(screen.getByRole('link', { name: 'Clase con Sarah' })).toHaveAttribute(
      'href',
      `/clases/${overview.session.id}`,
    )
  })
})
