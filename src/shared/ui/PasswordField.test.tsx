import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { PasswordField } from './PasswordField'

describe('PasswordField', () => {
  it('hides the password until the toggle is pressed', async () => {
    render(<PasswordField label="Contraseña" />)
    const input = screen.getByLabelText('Contraseña')
    const toggle = screen.getByRole('button', { name: 'Mostrar contraseña' })

    expect(input).toHaveAttribute('type', 'password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(toggle)
    expect(input).toHaveAttribute('type', 'text')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(toggle)
    expect(input).toHaveAttribute('type', 'password')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
  })

  it('keeps the error announced on the input', () => {
    render(<PasswordField label="Contraseña" error="Escribe tu contraseña" />)

    const input = screen.getByLabelText('Contraseña')
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Escribe tu contraseña')
  })

  it('lets the parent focus the input', () => {
    let input: HTMLInputElement | null = null
    render(
      <PasswordField
        label="Contraseña"
        ref={(element) => {
          input = element
        }}
      />,
    )

    expect(input).toBe(screen.getByLabelText('Contraseña'))
  })
})
