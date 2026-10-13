import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it('opens on the entries section', () => {
    render(<App />)

    expect(screen.getByRole('heading', { level: 1, name: 'Registros' })).toBeInTheDocument()
  })
})
