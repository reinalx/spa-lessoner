import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Menu, MenuItem, MenuSeparator } from './Menu'

function renderMenu() {
  render(
    <div>
      <Menu label="Más opciones" icon="⋮">
        {(close) => (
          <>
            <MenuItem icon={null} label="Cerrar sesión" description="Solo en este dispositivo" />
            <MenuItem icon={null} label="Otra acción" onClick={close} />
          </>
        )}
      </Menu>
      <button type="button">Fuera</button>
    </div>,
  )
  return screen.getByRole('button', { name: 'Más opciones' })
}

describe('Menu', () => {
  it('announces that it opens a menu and whether it is open', async () => {
    const trigger = renderMenu()
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await userEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', screen.getByRole('menu').id)
  })

  it('moves the focus to the first item when it opens', async () => {
    await userEvent.click(renderMenu())

    expect(screen.getByRole('menuitem', { name: /Cerrar sesión/ })).toHaveFocus()
  })

  it('moves between items with the arrows, Home and End', async () => {
    await userEvent.click(renderMenu())
    const [first, last] = screen.getAllByRole('menuitem')

    await userEvent.keyboard('{ArrowDown}')
    expect(last).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(first).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(last).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(first).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(last).toHaveFocus()
  })

  it('closes with Escape and returns the focus to the trigger', async () => {
    const trigger = renderMenu()
    await userEvent.click(trigger)

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('closes when pressing outside', async () => {
    await userEvent.click(renderMenu())

    await userEvent.click(screen.getByRole('button', { name: 'Fuera' }))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes with Tab', async () => {
    await userEvent.click(renderMenu())

    await userEvent.tab()

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('lets an item close the menu', async () => {
    await userEvent.click(renderMenu())

    await userEvent.click(screen.getByRole('menuitem', { name: 'Otra acción' }))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('skips a separator when moving with the arrows', async () => {
    render(
      <Menu label="Más opciones" icon="⋮">
        {() => (
          <>
            <MenuItem icon={null} label="Ajustes" />
            <MenuSeparator />
            <MenuItem icon={null} label="Cerrar sesión" />
          </>
        )}
      </Menu>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))
    expect(screen.getByRole('menuitem', { name: 'Ajustes' })).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')

    expect(screen.getByRole('menuitem', { name: 'Cerrar sesión' })).toHaveFocus()
    expect(screen.getByRole('separator')).toBeInTheDocument()
  })
})
