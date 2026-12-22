import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/shared/test/render'
import { AddEntryButton } from './AddEntryButton'

const button = () => screen.getByRole('button', { name: 'Nueva entrada' })

describe('AddEntryButton shortcut', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('opens the form with N and leaves the letter out of the fields', async () => {
    renderWithProviders(<AddEntryButton />)

    await userEvent.keyboard('n')

    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toBeInTheDocument()
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('')
    expect(screen.getByLabelText('Lo que dije')).toHaveFocus()
  })

  it('opens without the scale animation with N and with it from the button', async () => {
    renderWithProviders(<AddEntryButton />)

    await userEvent.keyboard('n')
    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toHaveAttribute('data-instant')

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    await userEvent.click(button())
    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).not.toHaveAttribute(
      'data-instant',
    )
  })

  it('writes the letter in a text field instead of opening the form', async () => {
    renderWithProviders(
      <>
        <input aria-label="Buscar" />
        <AddEntryButton />
      </>,
    )

    await userEvent.type(screen.getByLabelText('Buscar'), 'n')

    expect(screen.getByLabelText('Buscar')).toHaveValue('n')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('does nothing while the sheet is open', async () => {
    renderWithProviders(<AddEntryButton />)
    await userEvent.click(button())
    screen.getByRole('button', { name: 'Cerrar' }).focus()

    await userEvent.keyboard('n')

    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.getByLabelText('Lo que dije')).toHaveValue('')
  })

  it.each([
    ['Ctrl', '{Control>}n{/Control}'],
    ['Cmd', '{Meta>}n{/Meta}'],
    ['Alt', '{Alt>}n{/Alt}'],
  ])('does not open the form with %s+N', async (_name, keys) => {
    renderWithProviders(<AddEntryButton />)

    await userEvent.keyboard(keys)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('announces the shortcut in the tooltip without drawing the key', () => {
    renderWithProviders(<AddEntryButton />)

    expect(button()).toHaveAttribute('aria-keyshortcuts', 'N')
    expect(button()).toHaveAttribute('title', 'Nueva entrada (N)')
    expect(button().querySelector('kbd')).toBeNull()
  })
})

describe('AddEntryButton inline', () => {
  it('says «Añadir entrada» unless it is given another label', () => {
    renderWithProviders(<AddEntryButton variant="inline" />)

    expect(screen.getByRole('button', { name: 'Añadir entrada' })).toBeInTheDocument()
  })

  it('shows the label it is given', async () => {
    renderWithProviders(<AddEntryButton variant="inline" label="Registrar un error" />)

    await userEvent.click(screen.getByRole('button', { name: 'Registrar un error' }))

    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toBeInTheDocument()
  })
})

describe('AddEntryButton prominent variant', () => {
  it('shows its label and opens the form', async () => {
    renderWithProviders(<AddEntryButton variant="prominent" label="Registrar un error" />)

    await userEvent.click(screen.getByRole('button', { name: 'Registrar un error' }))

    expect(screen.getByRole('dialog', { name: 'Nueva entrada' })).toBeInTheDocument()
  })
})
