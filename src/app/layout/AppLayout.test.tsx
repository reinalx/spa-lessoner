import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '../router'

function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

describe('AppLayout', () => {
  it('shows the four sections in the main navigation', () => {
    renderAt('/')

    const navigation = screen.getByRole('navigation', { name: 'Principal' })
    expect(
      within(navigation)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Registros', 'Clases', 'Métricas', 'Etiquetas'])
  })

  it('marks the current section and renders its page', () => {
    renderAt('/metricas')

    expect(screen.getByRole('link', { name: 'Métricas' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Registros' })).not.toHaveAttribute('aria-current')
    expect(screen.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument()
  })
})
