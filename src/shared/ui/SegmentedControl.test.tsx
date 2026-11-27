import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { SegmentedControl } from './SegmentedControl'
import { Switch } from './Switch'

const OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'ERROR', label: 'Error', color: '#C2410C' },
  { value: 'IMPROVEMENT', label: 'Mejora', color: '#1D4ED8' },
] as const

function Segmented() {
  const [value, setValue] = useState<(typeof OPTIONS)[number]['value']>('ALL')
  return <SegmentedControl label="Tipo" options={OPTIONS} value={value} onChange={setValue} />
}

describe('SegmentedControl', () => {
  it('is a radio group that checks the pressed option', async () => {
    render(<Segmented />)

    expect(screen.getByRole('radiogroup', { name: 'Tipo' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Todos' })).toBeChecked()

    await userEvent.click(screen.getByRole('radio', { name: 'Mejora' }))

    expect(screen.getByRole('radio', { name: 'Mejora' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Todos' })).not.toBeChecked()
  })

  it('moves with the arrow keys', async () => {
    render(<Segmented />)
    screen.getByRole('radio', { name: 'Todos' }).focus()

    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Error' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Error' })).toHaveFocus()

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'Mejora' })).toBeChecked()
  })
})

function Toggle() {
  const [checked, setChecked] = useState(false)
  return (
    <>
      <span id="pending">Pendientes</span>
      <Switch checked={checked} onChange={setChecked} aria-labelledby="pending" />
    </>
  )
}

describe('Switch', () => {
  it('is a switch that toggles on press and with the space key', async () => {
    render(<Toggle />)
    const toggle = screen.getByRole('switch', { name: 'Pendientes' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')

    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')

    await userEvent.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-checked', 'false')
  })
})
