import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import type { Preset } from '../model/periods'
import { PeriodSwitch } from './PeriodSwitch'

function Controlled({ initial }: { initial: Preset | null }) {
  const [value, setValue] = useState(initial)
  return <PeriodSwitch value={value} onChange={setValue} />
}

const radio = (name: string) => screen.getByRole('radio', { name })

describe('PeriodSwitch', () => {
  it('offers the four periods and marks the chosen one', () => {
    render(<Controlled initial="month" />)

    expect(screen.getByRole('radiogroup', { name: 'Periodo' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').map((option) => option.textContent)).toEqual([
      'Semana',
      'Mes',
      '3 meses',
      'Año',
    ])
    expect(screen.getByRole('radio', { checked: true })).toHaveTextContent('Mes')
  })

  it('moves and focuses with the arrow keys, going around', async () => {
    const user = userEvent.setup()
    render(<Controlled initial="month" />)
    await user.tab()
    expect(radio('Mes')).toHaveFocus()

    await user.keyboard('{ArrowRight}')

    expect(radio('3 meses')).toHaveFocus()
    expect(radio('3 meses')).toBeChecked()

    await user.keyboard('{ArrowRight}{ArrowRight}')

    expect(radio('Semana')).toHaveFocus()

    await user.keyboard('{ArrowLeft}')

    expect(radio('Año')).toBeChecked()
  })

  it('marks none for a range of the user and can still be reached with the keyboard', async () => {
    const user = userEvent.setup()
    render(<Controlled initial={null} />)

    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument()
    await user.tab()

    expect(radio('Semana')).toHaveFocus()
  })

  it('chooses a period with a click', async () => {
    const user = userEvent.setup()
    render(<Controlled initial="month" />)

    await user.click(radio('Año'))

    expect(radio('Año')).toBeChecked()
    expect(radio('Mes')).not.toBeChecked()
  })
})
