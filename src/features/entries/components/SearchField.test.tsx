import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { SearchField } from './SearchField'

function Controlled({
  variant,
  initial = '',
}: {
  variant: 'mobile' | 'desktop'
  initial?: string
}) {
  const [value, setValue] = useState(initial)
  return <SearchField variant={variant} value={value} onChange={setValue} />
}

describe('SearchField', () => {
  it.each([
    ['mobile', 'Buscar en frases y explicaciones'],
    ['desktop', 'Buscar frases y explicaciones'],
  ] as const)('labels the %s field and limits it to 100 characters', (variant, placeholder) => {
    render(<Controlled variant={variant} />)

    const field = screen.getByRole('searchbox', { name: 'Buscar en mis entradas' })
    expect(field).toHaveAttribute('placeholder', placeholder)
    expect(field).toHaveAttribute('maxLength', '100')
    expect(field).toHaveAttribute('autoComplete', 'off')
  })

  it('offers to clear only with text, and clearing keeps the focus in the field', async () => {
    render(<Controlled variant="mobile" />)
    const field = screen.getByRole('searchbox')
    expect(screen.queryByRole('button', { name: 'Borrar la búsqueda' })).not.toBeInTheDocument()

    await userEvent.type(field, 'expectd')
    await userEvent.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }))

    expect(field).toHaveValue('')
    expect(field).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Borrar la búsqueda' })).not.toBeInTheDocument()
  })

  it('gives the / hint only in the desktop tooltip, never inside the field', () => {
    const { container, rerender } = render(<Controlled variant="desktop" />)
    expect(screen.getByRole('searchbox')).toHaveAttribute('title', 'Buscar (/)')
    expect(container.querySelector('kbd')).toBeNull()

    rerender(<Controlled variant="mobile" />)
    expect(screen.getByRole('searchbox')).not.toHaveAttribute('title')
  })
})
