import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { TAGS_SETTINGS_PATH } from '../paths'
import type { SettingsSection } from '../model/settingsSections'
import { SettingsPage } from './SettingsPage'

function open(sections?: readonly SettingsSection[]) {
  return renderRoutes(
    [
      { path: '/ajustes', element: <SettingsPage sections={sections} /> },
      { path: TAGS_SETTINGS_PATH, element: <h1>Pantalla de etiquetas</h1> },
    ],
    '/ajustes',
  )
}

describe('SettingsPage', () => {
  afterEach(() => {
    server.events.removeAllListeners()
  })

  it('shows Etiquetas under Registros with its description, without asking the API for anything', () => {
    const requested = vi.fn()
    server.events.on('request:start', requested)

    open()

    expect(screen.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeInTheDocument()
    const section = screen.getByRole('region', { name: 'Registros' })
    const link = within(section).getByRole('link', { name: /Etiquetas/ })
    expect(within(link).getByText('Crea, renombra y elimina tus etiquetas')).toBeInTheDocument()
    expect(requested).not.toHaveBeenCalled()
  })

  it('opens an item on its screen, remembering that it comes from Ajustes', async () => {
    const { router } = open()

    await userEvent.click(screen.getByRole('link', { name: /Etiquetas/ }))

    expect(router.state.location.pathname).toBe(TAGS_SETTINGS_PATH)
    expect(router.state.location.state).toEqual({ fromSettings: true })
  })

  it('draws the sections it is given, in order and with the same markup', () => {
    open([
      {
        title: 'Registros',
        items: [{ to: '/a', label: 'Etiquetas', description: 'Las etiquetas', icon: 'tag' }],
      },
      {
        title: 'General',
        items: [{ to: '/b', label: 'Idioma', description: 'El idioma', icon: 'settings' }],
      },
    ])

    const sections = screen.getAllByRole('region')

    expect(sections.map((section) => section.querySelector('h2')?.textContent)).toEqual([
      'Registros',
      'General',
    ])
    const [firstRow, secondRow] = sections.map((section) => section.querySelector('a'))
    expect(firstRow?.className).toBe(secondRow?.className)
    expect(secondRow).toHaveAccessibleName(/Idioma/)
    expect(secondRow).toHaveAttribute('href', '/b')
  })
})
