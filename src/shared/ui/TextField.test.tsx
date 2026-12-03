import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

describe('TextArea for a phrase', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const renderPhrase = (value: string) =>
    render(<TextArea label="Lo que dije" phrase value={value} onChange={vi.fn()} />)

  it('starts on a single row', () => {
    renderPhrase('')

    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '1')
  })

  it('grows to its content where field-sizing is not supported', () => {
    vi.stubGlobal('CSS', { supports: () => false })
    vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockReturnValue(76)

    renderPhrase('Yesterday I have went to the supermarket')

    expect(screen.getByRole('textbox')).toHaveStyle({ height: '76px' })
  })

  it('fits again once a field mounted hidden is shown', () => {
    vi.stubGlobal('CSS', { supports: () => false })
    let resized = vi.fn()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn()
        disconnect = vi.fn()
        constructor(callback: () => void) {
          resized = vi.fn(callback)
        }
      },
    )
    const width = vi.spyOn(HTMLTextAreaElement.prototype, 'clientWidth', 'get').mockReturnValue(0)
    const height = vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockReturnValue(0)
    renderPhrase('Yesterday I have went to the supermarket')

    width.mockReturnValue(340)
    height.mockReturnValue(102)
    act(() => {
      resized()
    })

    expect(screen.getByRole('textbox')).toHaveStyle({ height: '102px' })
  })

  it('leaves the height to CSS where field-sizing is supported', () => {
    vi.stubGlobal('CSS', { supports: () => true })

    renderPhrase('Yesterday I have went to the supermarket')

    expect(screen.getByRole('textbox').style.height).toBe('')
  })
})
