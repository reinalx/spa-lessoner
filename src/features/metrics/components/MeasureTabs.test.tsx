import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import type { Measure } from '../model/chartGeometry'
import { MeasureTabs } from './MeasureTabs'

function Tabs() {
  const [measure, setMeasure] = useState<Measure>('average')
  return <MeasureTabs value={measure} panelId="chart" onChange={setMeasure} />
}

const tab = (name: string) => screen.getByRole('tab', { name })

describe('MeasureTabs', () => {
  it('starts on the average and changes by click and with the arrows', async () => {
    const user = userEvent.setup()
    render(<Tabs />)

    expect(screen.getByRole('tablist', { name: 'Medida' })).toBeInTheDocument()
    expect(tab('Media por clase')).toHaveAttribute('aria-selected', 'true')
    expect(tab('Errores y mejoras')).toHaveAttribute('tabindex', '-1')

    await user.click(tab('Errores y mejoras'))
    expect(tab('Errores y mejoras')).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowRight}')
    expect(tab('Media por clase')).toHaveFocus()
    expect(tab('Media por clase')).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{ArrowLeft}')
    expect(tab('Errores y mejoras')).toHaveAttribute('aria-selected', 'true')
  })
})
