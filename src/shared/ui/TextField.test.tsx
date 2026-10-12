import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TextArea, TextField } from './TextField'

describe('TextField', () => {
  it('is labelled and described by its hint', () => {
    render(<TextField label="Lo que dije" hint="Tal cual lo dijiste" />)

    const input = screen.getByLabelText('Lo que dije')
    expect(input).toHaveAccessibleDescription('Tal cual lo dijiste')
    expect(input).not.toBeInvalid()
  })

  it('announces the error instead of the hint', () => {
    render(
      <TextField label="Cómo se dice" hint="La forma correcta" error="Escribe la forma correcta" />,
    )

    const input = screen.getByLabelText('Cómo se dice')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Escribe la forma correcta')
    expect(screen.queryByText('La forma correcta')).not.toBeInTheDocument()
  })

  it('marks optional fields in the label', () => {
    render(<TextArea label="Explicación" optional />)

    expect(screen.getByRole('textbox')).toHaveAccessibleName('Explicación (opcional)')
  })
})
