import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { classSession, classSessionOverview } from '../testing/classSessionHandlers'
import type { MonthGroup } from '../model/classSessionList'
import { ClassSessionsTable } from './ClassSessionsTable'

const withSarah = classSessionOverview({
  session: classSession({
    title: 'Clase con Sarah',
    startedAt: new Date(2026, 9, 8, 18, 0).toISOString(),
  }),
  durationMinutes: 65,
  entryCount: 7,
  errorCount: 5,
  improvementCount: 0,
  pendingCount: 2,
})
const withoutEntries = classSessionOverview({
  session: classSession({ title: null, startedAt: new Date(2026, 8, 30, 10, 30).toISOString() }),
  durationMinutes: 45,
})

const groups: MonthGroup[] = [
  { month: '2026-10', label: 'Octubre 2026', classCount: 4, items: [withSarah] },
  { month: '2026-09', label: 'Septiembre 2026', classCount: 2, items: [withoutEntries] },
]

function renderTable() {
  renderRoutes([{ path: '/', element: <ClassSessionsTable groups={groups} /> }], '/')
}

describe('ClassSessionsTable', () => {
  it('has the six columns of the design', () => {
    renderTable()

    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(
      expect.arrayContaining(['Fecha', 'Clase', 'Duración', 'Errores', 'Mejoras', 'Pendientes']),
    )
    expect(screen.getByRole('table', { name: 'Tus clases' })).toBeInTheDocument()
  })

  it('puts a row of the month, with its total, before the classes of the month', () => {
    renderTable()

    expect(screen.getAllByRole('row').map((row) => row.firstElementChild?.textContent)).toEqual([
      'Fecha',
      'Octubre 2026 · 4 clases',
      'jue 8 oct · 18:00',
      'Septiembre 2026 · 2 clases',
      'mié 30 sept · 10:30',
    ])
  })

  it('shows the date, the class, the duration and the counts of each class', () => {
    renderTable()

    const cells = within(screen.getByRole('row', { name: /Clase con Sarah/ })).getAllByRole('cell')
    expect(cells.map((cell) => cell.textContent)).toEqual([
      'jue 8 oct · 18:00',
      'Clase con Sarah',
      '1 h 05 min',
      '5',
      '0',
      '2',
    ])
    expect(screen.getByRole('link', { name: 'Clase con Sarah' })).toHaveAttribute(
      'href',
      `/clases/${withSarah.session.id}`,
    )
  })

  it('says "Sin errores" in Pendientes for a class without entries', () => {
    renderTable()

    const cells = within(screen.getByRole('row', { name: /Clase del mié 30 sept/ })).getAllByRole(
      'cell',
    )
    expect(cells.at(-1)).toHaveTextContent('Sin errores')
  })
})
