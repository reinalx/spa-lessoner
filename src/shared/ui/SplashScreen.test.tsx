import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SplashScreen } from './SplashScreen'

describe('SplashScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('is announced as a loading status', () => {
    render(<SplashScreen />)

    expect(screen.getByRole('status', { name: 'Cargando Lessoner' })).toBeInTheDocument()
  })

  it('shows the loading indicator once the wait reaches 1.3 seconds, 1 second after the splash appears', () => {
    render(<SplashScreen />)

    act(() => {
      vi.advanceTimersByTime(999)
    })
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('replaces the indicator with the message and its action', () => {
    const onClick = vi.fn()
    render(
      <SplashScreen
        message="No se ha podido comprobar tu sesión."
        action={{ label: 'Reintentar', onClick }}
      />,
    )
    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(screen.getByText('No se ha podido comprobar tu sesión.')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
