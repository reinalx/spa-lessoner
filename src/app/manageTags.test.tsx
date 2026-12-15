import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { authHandlers } from '@/features/auth'
import { classSessionHandlers } from '@/features/class-sessions'
import { entriesHandlers, entry, entryDetail } from '@/features/entries'
import { newTag, tagsHandlers, type TagOverview } from '@/features/tags'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { routes } from './router'

afterEach(() => {
  localStorage.clear()
})

function serve() {
  const world: { tags: TagOverview[] } = { tags: [] }
  const original = newTag('Artículos', 1)
  world.tags = [original]
  const saved = entry({ correctedText: 'I am a teacher.' })
  const read = () => ({
    ...saved,
    tags: [world.tags.find(({ id }) => id === original.id) ?? original],
  })
  const requests: URLSearchParams[] = []
  server.use(
    authHandlers.signedIn(),
    classSessionHandlers.none(),
    classSessionHandlers.listEmpty(),
    entriesHandlers.pendingCount(0),
    entriesHandlers.list(
      () => [read()],
      (query) => requests.push(query),
    ),
    entriesHandlers.detail(() => entryDetail(read())),
    tagsHandlers.list(() => world.tags),
    tagsHandlers.listDeleted(),
    tagsHandlers.create((tag) => (world.tags = [...world.tags, tag])),
    tagsHandlers.rename(
      () => world.tags,
      (renamed) => {
        Object.assign(original, renamed)
        world.tags = [original]
      },
    ),
    tagsHandlers.remove((id) => (world.tags = world.tags.filter((tag) => tag.id !== id))),
  )
  return { tag: original, requests }
}

type User = ReturnType<typeof userEvent.setup>

async function openTags(user: User) {
  await user.click(screen.getByRole('button', { name: 'Más opciones' }))
  await user.click(screen.getByRole('menuitem', { name: 'Ajustes' }))
  await user.click(await screen.findByRole('link', { name: /^Etiquetas/ }))
}

async function backToRegistros(user: User) {
  await user.click(screen.getByRole('link', { name: 'Volver a Ajustes' }))
  await user.click(await screen.findByRole('link', { name: 'Volver' }))
}

describe('managing tags across the app', () => {
  it('keeps a tag created from a new entry that is never saved', async () => {
    serve()
    const user = userEvent.setup()
    renderRoutes(routes, '/')
    await user.click(await screen.findByRole('button', { name: 'Nueva entrada' }))
    const dialog = screen.getByRole('dialog', { name: 'Nueva entrada' })

    await user.click(await within(dialog).findByRole('button', { name: 'Nueva etiqueta' }))
    await user.type(within(dialog).getByRole('combobox'), 'Inglés de oficina{Enter}')
    await within(dialog).findByRole('button', { name: 'Inglés de oficina', pressed: true })
    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    await openTags(user)

    const list = await screen.findByRole('list', { name: 'Mis etiquetas' })
    expect(within(list).getByText('Inglés de oficina')).toBeInTheDocument()
  })

  it('shows a rename in Registros and drops a deleted tag from the filter only', async () => {
    const { tag, requests } = serve()
    const user = userEvent.setup()
    renderRoutes(routes, '/')
    await user.click(await screen.findByRole('button', { name: /^Filtros/ }))
    const panel = screen.getByRole('dialog', { name: 'Filtros' })
    await user.click(await within(panel).findByRole('button', { name: 'Artículos' }))
    await user.click(await within(panel).findByRole('button', { name: /^Ver / }))
    expect(requests.at(-1)?.getAll('tagId')).toEqual([tag.id])

    await openTags(user)
    await user.click(await screen.findByRole('button', { name: /^Artículos/ }))
    await user.clear(screen.getByRole('textbox', { name: 'Nombre' }))
    await user.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Articles{Enter}')
    await screen.findByRole('button', { name: /^Articles/ })
    await backToRegistros(user)
    const filters = await screen.findByRole('group', { name: 'Filtros activos' })
    await waitFor(() => {
      expect(filters).toHaveTextContent('Articles')
    })

    await openTags(user)
    await user.click(await screen.findByRole('button', { name: /^Articles/ }))
    await user.click(screen.getByRole('button', { name: 'Eliminar etiqueta' }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Eliminar etiqueta' }),
    )
    await screen.findByText('Etiqueta «Articles» eliminada')
    await backToRegistros(user)

    await waitFor(() => {
      expect(screen.queryByRole('group', { name: 'Filtros activos' })).not.toBeInTheDocument()
    })
    await user.click(await screen.findByRole('link', { name: /I am a teacher/ }))
    expect(
      await within(await screen.findByRole('dialog')).findByText('Articles'),
    ).toBeInTheDocument()
  })
})
