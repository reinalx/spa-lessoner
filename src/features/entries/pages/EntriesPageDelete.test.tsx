import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { tagsHandlers } from '@/features/tags'
import { setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { Entry } from '../api/entriesApi'
import { entriesHandlers, entry } from '../testing/entriesHandlers'
import { EntriesPage } from './EntriesPage'

const explained = entry({
  originalText: 'She explained me the problem.',
  correctedText: 'She explained the problem to me.',
})
const other = entry({ originalText: 'I have 30 years.', correctedText: 'I am 30 years old.' })

let stored: Entry[]
let deleted: string[]

function renderPage(path = '/') {
  return renderRoutes(
    [
      {
        path: '/',
        element: <EntriesPage />,
        children: [{ path: 'entradas/:id', element: <p>Detalle abierto</p> }],
      },
    ],
    path,
  )
}

const rowOf = (text: string) => screen.getByText(text).closest('tr') ?? document.body

beforeEach(() => {
  stored = [explained, other]
  deleted = []
  server.use(
    tagsHandlers.list(),
    entriesHandlers.list(() => stored),
    entriesHandlers.remove((id) => {
      deleted.push(id)
      stored = stored.filter((kept) => kept.id !== id)
    }),
  )
})

describe('Deleting from the entry menu on mobile', () => {
  it('closes the menu, removes the card and offers to undo', async () => {
    const user = userEvent.setup()
    renderPage()

    const card = (await screen.findByText(explained.originalText)).closest('article')
    await user.click(
      within(card ?? document.body).getByRole('button', { name: 'Opciones de la entrada' }),
    )
    const item = screen.getByRole('menuitem', { name: 'Eliminar entrada' })
    expect(item.querySelector('svg')).not.toBeNull()
    await user.click(item)

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText(explained.originalText)).not.toBeInTheDocument()
    })
    expect(screen.getByText('Entrada eliminada')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeInTheDocument()
    expect(deleted).toEqual([explained.id])
  })
})

describe('Deleting on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('shows «Eliminar entrada» under «Editar entrada» with Supr in the tooltip', async () => {
    const user = userEvent.setup()
    renderPage()

    await screen.findByText(explained.originalText)
    await user.click(
      within(rowOf(explained.originalText)).getByRole('button', {
        name: 'Opciones de la entrada',
      }),
    )

    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Editar entrada',
      'Eliminar entrada',
    ])
    const item = screen.getByRole('menuitem', { name: 'Eliminar entrada' })
    expect(item).toHaveAttribute('aria-keyshortcuts', 'Delete')
    expect(item).toHaveAttribute('title', 'Eliminar entrada (Supr)')
    expect(item.querySelector('kbd')).toBeNull()
    expect(item.querySelector('svg')).toBeNull()
  })

  it('deletes the row with Supr from its link', async () => {
    const user = userEvent.setup()
    renderPage()

    await screen.findByText(explained.originalText)
    within(rowOf(explained.originalText)).getByRole('link').focus()
    await user.keyboard('{Delete}')

    await waitFor(() => {
      expect(screen.queryByText(explained.originalText)).not.toBeInTheDocument()
    })
    expect(screen.getByText('Entrada eliminada')).toBeInTheDocument()
    expect(deleted).toEqual([explained.id])
  })

  it('deletes the row with Supr from its menu button and from its open menu', async () => {
    const user = userEvent.setup()
    renderPage()

    await screen.findByText(explained.originalText)
    within(rowOf(explained.originalText))
      .getByRole('button', { name: 'Opciones de la entrada' })
      .focus()
    await user.keyboard('{Delete}')
    await waitFor(() => {
      expect(deleted).toEqual([explained.id])
    })

    await user.click(
      within(rowOf(other.originalText)).getByRole('button', { name: 'Opciones de la entrada' }),
    )
    expect(screen.getByRole('menuitem', { name: 'Editar entrada' })).toHaveFocus()
    await user.keyboard('{Delete}')
    await waitFor(() => {
      expect(deleted).toEqual([explained.id, other.id])
    })
  })

  it('does not delete while typing in the edit sheet or outside a row', async () => {
    const user = userEvent.setup()
    renderPage()

    await screen.findByText(explained.originalText)
    screen.getByRole('region', { name: 'Entradas' }).focus()
    await user.keyboard('{Delete}')

    await user.click(
      within(rowOf(explained.originalText)).getByRole('button', {
        name: 'Opciones de la entrada',
      }),
    )
    await user.click(screen.getByRole('menuitem', { name: 'Editar entrada' }))
    await screen.findByRole('dialog', { name: 'Editar entrada' })
    await user.click(screen.getByLabelText('Lo que dije'))
    await user.keyboard('{Delete}')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(deleted).toEqual([])
    expect(screen.getByText(explained.originalText)).toBeInTheDocument()
  })

  it('closes the open detail when its row is deleted with Supr', async () => {
    const user = userEvent.setup()
    const { router } = renderPage(`/entradas/${explained.id}`)

    await screen.findByText(explained.originalText)
    within(rowOf(explained.originalText)).getByRole('link').focus()
    await user.keyboard('{Delete}')

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
    expect(screen.queryByText('Detalle abierto')).not.toBeInTheDocument()
    expect(screen.getByText('Entrada eliminada')).toBeInTheDocument()
  })
})
