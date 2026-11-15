import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from './Alert'

describe('Alert', () => {
  it('announces its message', () => {
    render(<Alert icon="offline">Sin conexión.</Alert>)

    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión.')
  })
})
