import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { EntryType } from '../api/entriesApi'
import { EntryTypeSelector } from './EntryTypeSelector'

function Harness({ onSubmit = vi.fn(), disabled = false }) {
  const [type, setType] = useState<EntryType>('ERROR')
  return (
    <form onSubmit={onSubmit}>
      <EntryTypeSelector value={type} onChange={setType} size="large" disabled={disabled} />
    </form>
  )
}

describe('EntryTypeSelector', () => {
  it('is a radiogroup with Error checked by default', () => {
    render(<Harness />)

    expect(screen.getByRole('radiogroup', { name: 'Tipo de entrada' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Error' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Mejora' })).not.toBeChecked()
  })

  it('checks the other option on click', async () => {
    render(<Harness />)

    await userEvent.click(screen.getByRole('radio', { name: 'Mejora' }))

    expect(screen.getByRole('radio', { name: 'Mejora' })).toBeChecked()
  })

  it('moves the check and the focus with the arrows', async () => {
    render(<Harness />)
    await userEvent.tab()

    await userEvent.keyboard('{ArrowRight}')

    expect(screen.getByRole('radio', { name: 'Mejora' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Mejora' })).toHaveFocus()
  })

  it('does not submit the form with Enter', async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
      event.preventDefault()
    })
    render(<Harness onSubmit={onSubmit} />)
    await userEvent.tab()

    await userEvent.keyboard('{Enter}')

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('blocks the options while disabled', async () => {
    render(<Harness disabled />)

    await userEvent.click(screen.getByRole('radio', { name: 'Mejora' }))

    expect(screen.getByRole('radio', { name: 'Error' })).toBeChecked()
  })
})
