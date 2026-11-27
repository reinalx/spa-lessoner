import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import {
  classSession,
  classSessionHandlers,
  classSessionOverview,
  classSessionSummary,
} from '../testing/classSessionHandlers'
import { classSessionFilterSlot } from './classSessionFilterSlot'

const at = (month: number, day: number, hours: number) =>
  new Date(2026, month, day, hours, 0).toISOString()

const sarah = classSession({
  id: 'sarah',
  title: 'Clase con Sarah',
  startedAt: at(9, 13, 18),
  endedAt: at(9, 13, 19),
})
const friday = classSession({ id: 'friday', startedAt: at(9, 2, 18), endedAt: at(9, 2, 19) })
const past = [sarah, friday].map((session) => classSessionOverview({ session }))

function Field({ initial = null as string | null, onChange = vi.fn() }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      {classSessionFilterSlot.field({
        value,
        onChange: (next) => {
          setValue(next)
          onChange(next)
        },
      })}
      <output>{value ?? 'all'}</output>
    </>
  )
}

describe('Class filter', () => {
  beforeEach(() => {
    server.use(classSessionHandlers.list(past))
  })

  it('offers every class first, then without class and the classes by month', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Field />)

    await user.click(screen.getByRole('combobox', { name: 'Clase: Todas las clases' }))

    const list = screen.getByRole('listbox', { name: 'Clase' })
    await within(list).findByRole('option', { name: /Clase con Sarah/ })
    const names = within(list)
      .getAllByRole('option')
      .map((option) => option.textContent)
    expect(names[0]).toBe('Todas las clases')
    expect(names[1]).toBe('Sin clase')
    expect(within(list).getByRole('option', { name: 'Todas las clases' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(within(list).getByRole('group', { name: /octubre/i })).toBeInTheDocument()
  })

  it('returns the id of the chosen class and none without class', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithProviders(<Field onChange={onChange} />)

    await user.click(screen.getByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: /Clase con Sarah/ }))
    expect(onChange).toHaveBeenLastCalledWith('sarah')
    expect(screen.getByRole('combobox', { name: 'Clase: Clase con Sarah' })).toBeInTheDocument()

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: 'Sin clase' }))
    expect(onChange).toHaveBeenLastCalledWith('none')
    expect(screen.getByRole('combobox', { name: 'Clase: Sin clase' })).toBeInTheDocument()
  })

  it('names a class by its title or its day, and warns when it no longer exists', async () => {
    server.use(classSessionHandlers.summary('friday', classSessionSummary({ session: friday })))
    const onMissing = vi.fn()
    renderWithProviders(
      <>
        <span data-testid="friday">
          {classSessionFilterSlot.value({ value: 'friday', onMissing })}
        </span>
        <span data-testid="none">{classSessionFilterSlot.value({ value: 'none', onMissing })}</span>
        <span data-testid="gone">{classSessionFilterSlot.value({ value: 'gone', onMissing })}</span>
      </>,
    )

    expect(await screen.findByText('Clase del vie 2 oct')).toBeInTheDocument()
    expect(screen.getByTestId('none')).toHaveTextContent('Sin clase')
    await waitFor(() => {
      expect(onMissing).toHaveBeenCalledOnce()
    })
  })
})
