import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LoadFailure } from './LoadFailure'

describe('LoadFailure', () => {
  it.each(['block', 'inline'] as const)(
    'announces the message and retries in the %s variant',
    async (variant) => {
      const onRetry = vi.fn()
      render(<LoadFailure variant={variant} message="No se han podido cargar." onRetry={onRetry} />)

      expect(screen.getByRole('alert')).toHaveTextContent('No se han podido cargar.')
      await userEvent.setup().click(screen.getByRole('button', { name: 'Reintentar' }))

      expect(onRetry).toHaveBeenCalledOnce()
    },
  )
})
