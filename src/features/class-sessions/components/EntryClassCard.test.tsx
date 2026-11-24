import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { classSession } from '../testing/classSessionHandlers'
import { entryClassSlot } from './EntryClassCard'

function renderCard(session: Parameters<typeof entryClassSlot>[0]['classSession']) {
  render(<MemoryRouter>{entryClassSlot({ classSession: session })}</MemoryRouter>)
}

const past = classSession({
  id: 'a6b1f2a0-0000-4000-8000-000000000001',
  startedAt: new Date(2026, 10, 20, 18, 0).toISOString(),
  endedAt: new Date(2026, 10, 20, 19, 0).toISOString(),
})

describe('entryClassSlot', () => {
  it('names a class without title after its day and links to it', () => {
    renderCard(past)

    expect(screen.getByRole('heading', { name: 'Clase' })).toBeInTheDocument()
    expect(screen.getByText('Clase del vie 20 nov')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ir a la clase' })).toHaveAttribute(
      'href',
      `/clases/${past.id}`,
    )
  })

  it('shows the title of the class when it has one', () => {
    renderCard({ ...past, title: 'Clase con Sarah' })

    expect(screen.getByText('Clase con Sarah')).toBeInTheDocument()
  })

  it('links the class in progress to its own screen', () => {
    renderCard({ ...past, endedAt: null })

    expect(screen.getByRole('link', { name: 'Ir a la clase' })).toHaveAttribute(
      'href',
      '/clases/en-curso',
    )
  })

  it('says there is no class and offers no link', () => {
    renderCard(null)

    expect(screen.getByText('Sin clase')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows a placeholder while the class arrives', () => {
    renderCard(undefined)

    expect(screen.queryByText('Sin clase')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
