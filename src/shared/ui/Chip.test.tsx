import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChipToggle } from './Chip'

describe('ChipToggle', () => {
  it('exposes whether it is selected and toggles on press', async () => {
    const onChange = vi.fn()
    render(<ChipToggle label="Gramática" selected={false} onChange={onChange} />)

    const chip = screen.getByRole('button', { name: 'Gramática' })
    expect(chip).toHaveAttribute('aria-pressed', 'false')

    await userEvent.click(chip)

    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('has a filter variant with a check, whatever the tag color', () => {
    render(<ChipToggle label="Gramática" selected variant="filter" onChange={vi.fn()} />)

    const chip = screen.getByRole('button', { name: 'Gramática' })
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    expect(chip.className).toMatch(/filter/)
    expect(chip.getAttribute('style')).toBeNull()
  })
})
