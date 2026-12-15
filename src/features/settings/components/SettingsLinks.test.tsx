import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Menu } from '@/shared/ui'
import { renderRoutes } from '@/shared/test/render'
import { SETTINGS_PATH } from '../paths'
import { SettingsMenuItem } from './SettingsMenuItem'
import { SettingsNavLink } from './SettingsNavLink'

function renderAt(path: string) {
  return renderRoutes(
    [
      {
        path: '*',
        element: (
          <>
            <Menu label="Más opciones" icon="⋮">
              {(close) => <SettingsMenuItem close={close} />}
            </Menu>
            <SettingsNavLink />
          </>
        ),
      },
    ],
    path,
  )
}

describe('SettingsMenuItem', () => {
  it('closes the menu and opens Ajustes remembering that it comes from the app', async () => {
    const { router } = renderAt('/clases')
    await userEvent.click(screen.getByRole('button', { name: 'Más opciones' }))

    await userEvent.click(screen.getByRole('menuitem', { name: 'Ajustes' }))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe(SETTINGS_PATH)
    expect(router.state.location.state).toEqual({ fromApp: true })
  })
})

describe('SettingsNavLink', () => {
  it('opens Ajustes remembering that it comes from the app', async () => {
    const { router } = renderAt('/clases')

    await userEvent.click(screen.getByRole('link', { name: 'Ajustes' }))

    expect(router.state.location.pathname).toBe(SETTINGS_PATH)
    expect(router.state.location.state).toEqual({ fromApp: true })
  })

  it.each(['/ajustes', '/ajustes/etiquetas'])('is the current page on %s', (path) => {
    renderAt(path)

    expect(screen.getByRole('link', { name: 'Ajustes' })).toHaveAttribute('aria-current', 'page')
  })

  it('is not the current page elsewhere', () => {
    renderAt('/clases')

    expect(screen.getByRole('link', { name: 'Ajustes' })).not.toHaveAttribute('aria-current')
  })
})
