import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import { setViewport } from '@/shared/test/matchMedia'
import { newTag, tagsHandlers } from '../testing/tagsHandlers'
import type { TagOverview } from '../model/tag'
import { TagsPage } from './TagsPage'

const verbs = newTag('Tiempos verbales', 31)
const grammar = newTag('Gramática', 23)
const articles = newTag('Artículos', 9)
const spelling = newTag('Ortografía', 0)

function serve(initial: TagOverview[] = [verbs, grammar, articles, spelling]) {
  const world = { tags: initial }
  server.use(
    tagsHandlers.list(() => world.tags),
    tagsHandlers.listDeleted(),
  )
  return world
}

function open() {
  const user = userEvent.setup()
  renderRoutes(
    [{ path: '/ajustes/etiquetas', element: <TagsPage back={<a href="/ajustes">Volver</a>} /> }],
    '/ajustes/etiquetas',
  )
  return user
}

const rows = () =>
  within(screen.getByRole('list', { name: 'Mis etiquetas' }))
    .getAllByRole('button')
    .map((row) => row.getAttribute('aria-label'))
const row = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name}`) })
const nameField = () => screen.getByRole('textbox', { name: 'Nombre' })
const button = (name: string) => screen.getByRole('button', { name })

async function openTag(name: string) {
  const user = open()
  await user.click(await row(name))
  return user
}

async function rewrite(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.clear(nameField())
  await user.type(nameField(), name)
}

describe('TagsPage', () => {
  it('lists the tags in the order received with their entries', async () => {
    serve()
    open()

    expect(screen.getByRole('status', { name: 'Cargando etiquetas' })).toBeInTheDocument()
    await screen.findByRole('list', { name: 'Mis etiquetas' })
    expect(rows()).toEqual([
      'Tiempos verbales, 31 entradas',
      'Gramática, 23 entradas',
      'Artículos, 9 entradas',
      'Ortografía, 0 entradas',
    ])
    expect(screen.getByText('4 etiquetas')).toBeInTheDocument()
  })

  it('shows only the number of entries in each row', async () => {
    serve()
    open()

    const list = await screen.findByRole('list', { name: 'Mis etiquetas' })

    expect(
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Tiempos verbales31', 'Gramática23', 'Artículos9', 'Ortografía0'])
  })

  it('announces a single entry in the singular', async () => {
    serve([newTag('Inglés de oficina', 1)])
    open()

    expect(await row('Inglés de oficina')).toHaveAccessibleName('Inglés de oficina, 1 entrada')
    expect(screen.getByText('1 etiqueta')).toBeInTheDocument()
  })

  it('explains the number at the foot of the list', async () => {
    serve()
    open()

    expect(
      await screen.findByText(
        'El número es cuántas entradas tiene cada etiqueta. Toca una para renombrarla o eliminarla.',
      ),
    ).toBeInTheDocument()
  })

  it('has its own header, with the back link in the slot and Nueva next to the total', async () => {
    serve()
    open()
    await screen.findByRole('list', { name: 'Mis etiquetas' })

    const header = screen.getByRole('heading', { level: 1, name: 'Etiquetas' }).parentElement
      ?.parentElement
    if (!header) throw new Error('The title has no header')
    expect(within(header).getByRole('link', { name: 'Volver' })).toBeInTheDocument()
    expect(within(header).getByText('4 etiquetas')).toBeInTheDocument()
    expect(within(header).getByRole('button', { name: 'Nueva' })).toBeInTheDocument()
  })

  it('adapts the copy to desktop', async () => {
    setViewport('desktop')
    serve()
    open()

    expect(await screen.findByText('4 etiquetas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nueva etiqueta' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'El número es cuántas entradas tiene cada etiqueta. Pulsa una para renombrarla o eliminarla.',
      ),
    ).toBeInTheDocument()
  })

  it.each(['loading', 'failure', 'empty'] as const)(
    'has neither Nueva, the total nor the note while the list is %s, but keeps the title and the back link',
    async (state) => {
      if (state === 'loading') server.use(tagsHandlers.listPending())
      if (state === 'failure') server.use(tagsHandlers.listError())
      if (state === 'empty') serve([])
      open()

      if (state === 'loading') {
        expect(screen.getByRole('status', { name: 'Cargando etiquetas' })).toBeInTheDocument()
      } else {
        await screen.findByRole(state === 'failure' ? 'alert' : 'heading', {
          name: state === 'failure' ? undefined : 'Aún no tienes etiquetas',
        })
      }

      expect(screen.getByRole('heading', { level: 1, name: 'Etiquetas' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Volver' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Nueva' })).not.toBeInTheDocument()
      expect(screen.queryByText(/^\d+ etiquetas?$/)).not.toBeInTheDocument()
      expect(screen.queryByText(/^El número es/)).not.toBeInTheDocument()
    },
  )

  it('shows six rows while loading', () => {
    server.use(tagsHandlers.listPending())
    open()

    const loading = screen.getByRole('status', { name: 'Cargando etiquetas' })

    expect(loading.children).toHaveLength(6)
  })

  it('retries after a failure', async () => {
    server.use(tagsHandlers.listError())
    const user = open()
    expect(await screen.findByText('No se han podido cargar tus etiquetas.')).toBeInTheDocument()

    serve()
    await user.click(button('Reintentar'))

    expect(await screen.findByRole('list', { name: 'Mis etiquetas' })).toBeInTheDocument()
  })

  it('invites to create the first tag', async () => {
    serve([])
    const user = open()

    expect(await screen.findByText('Aún no tienes etiquetas')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nueva' })).not.toBeInTheDocument()
    await user.click(button('Nueva etiqueta'))
    expect(screen.getByRole('dialog', { name: 'Nueva etiqueta' })).toBeInTheDocument()
  })

  describe('renaming', () => {
    it('sends the new name, closes and shows it', async () => {
      const world = serve()
      const sent: string[] = []
      server.use(
        tagsHandlers.rename(
          () => world.tags,
          (renamed) => {
            sent.push(renamed.name)
            world.tags = world.tags.map((tag) => (tag.id === renamed.id ? renamed : tag))
          },
        ),
      )
      const user = await openTag('Artículos')
      expect(nameField()).toHaveValue('Artículos')
      expect(
        screen.getByText('Está en 9 entradas. El nuevo nombre se verá en todas.'),
      ).toBeInTheDocument()

      await rewrite(user, 'Articles')
      await user.click(button('Guardar'))

      expect(await row('Articles')).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(sent).toEqual(['Articles'])
    })

    it('does not send a name in use', async () => {
      serve()
      const user = await openTag('Artículos')

      await rewrite(user, 'gramatica')
      await user.click(button('Guardar'))

      expect(screen.getByText('Ya tienes una etiqueta «Gramática».')).toBeInTheDocument()
      expect(screen.getByRole('dialog', { name: 'Etiqueta' })).toBeInTheDocument()
    })

    it('lets an accent of its own name be corrected', async () => {
      const office = newTag('Ingles de oficina', 1)
      serve([office])
      const sent: string[] = []
      server.use(tagsHandlers.rename([office], ({ name }) => sent.push(name)))
      const user = await openTag('Ingles de oficina')

      await rewrite(user, 'Inglés de oficina')
      await user.click(button('Guardar'))

      await waitFor(() => {
        expect(sent).toEqual(['Inglés de oficina'])
      })
    })

    it('closes without asking when nothing changed', async () => {
      serve()
      const user = await openTag('Artículos')

      await user.click(button('Guardar'))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('warns of the name of a deleted tag', async () => {
      serve()
      server.use(tagsHandlers.listDeleted([newTag('Pronunciación', 3)]))
      const user = await openTag('Artículos')

      await rewrite(user, 'pronunciacion')

      expect(
        await screen.findByText(
          'Ya tuviste una etiqueta «Pronunciación». Créala de nuevo para recuperarla.',
        ),
      ).toBeInTheDocument()
    })

    it.each([
      ['TAG_NAME_IN_USE', 'Ya tienes una etiqueta «Modismos».'],
      ['TAG_NAME_DELETED', 'Ya tuviste una etiqueta «Modismos». Créala de nuevo para recuperarla.'],
    ] as const)('shows the %s answer of the server', async (code, message) => {
      serve()
      server.use(tagsHandlers.renameConflict(code, newTag('Modismos')))
      const user = await openTag('Artículos')

      await rewrite(user, 'Modismos')
      await user.click(button('Guardar'))

      expect(await screen.findByText(message)).toBeInTheDocument()
    })

    it('keeps what was typed without network', async () => {
      serve()
      server.use(tagsHandlers.renameOffline())
      const user = await openTag('Artículos')

      await rewrite(user, 'Articles')
      await user.click(button('Guardar'))

      expect(await screen.findByText('No se ha podido guardar la etiqueta.')).toBeInTheDocument()
      expect(nameField()).toHaveValue('Articles')
    })

    it('says that the tag no longer exists', async () => {
      const world = serve()
      server.use(tagsHandlers.renameNotFound())
      const user = await openTag('Artículos')

      world.tags = [grammar]
      await rewrite(user, 'Articles')
      await user.click(button('Guardar'))

      expect(await screen.findByText('Esta etiqueta ya no existe.')).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      await waitFor(() => {
        expect(rows()).toEqual(['Gramática, 23 entradas'])
      })
    })
  })

  describe('creating', () => {
    it('creates a tag and lists it', async () => {
      const world = serve()
      server.use(tagsHandlers.create((tag) => (world.tags = [...world.tags, tag])))
      const user = open()
      await user.click(await screen.findByRole('button', { name: 'Nueva' }))
      expect(screen.getByText('Máximo 30 caracteres.')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Eliminar etiqueta' })).not.toBeInTheDocument()

      await user.type(nameField(), 'Modismos')
      await user.click(button('Crear'))

      expect(await row('Modismos')).toHaveAccessibleName('Modismos, 0 entradas')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it.each([
      ['Modismos', 5, 'modismos', 'Recuperarás «Modismos» con sus 5 entradas.'],
      ['Pronunciación', 3, 'pronunciacion', 'Recuperarás «Pronunciación» con sus 3 entradas.'],
    ])('recovers %s', async (name, count, typed, notice) => {
      const world = serve()
      const deleted = newTag(name, count)
      server.use(
        tagsHandlers.listDeleted([deleted]),
        tagsHandlers.createRecovered(deleted, () => (world.tags = [...world.tags, deleted])),
      )
      const user = open()
      await user.click(await screen.findByRole('button', { name: 'Nueva' }))

      await user.type(nameField(), typed)
      expect(await screen.findByText(notice)).toBeInTheDocument()
      await user.click(button('Recuperar'))

      expect(await row(name)).toHaveAccessibleName(`${name}, ${String(count)} entradas`)
    })

    it('does not send a name in use, and starts blank the next time', async () => {
      serve()
      const user = open()
      await user.click(await screen.findByRole('button', { name: 'Nueva' }))

      await user.type(nameField(), 'GRAMATICA')
      await user.click(button('Crear'))
      expect(screen.getByText('Ya tienes una etiqueta «Gramática».')).toBeInTheDocument()

      await user.click(button('Cerrar'))
      await user.click(button('Nueva'))
      expect(nameField()).toHaveValue('')
    })
  })

  describe('deleting', () => {
    it('leaves another open tag alone when a retry succeeds', async () => {
      serve()
      server.use(tagsHandlers.removeError())
      const user = await openTag('Artículos')
      await user.click(button('Eliminar etiqueta'))
      await user.click(
        within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Eliminar etiqueta' }),
      )
      const retry = await screen.findByRole('button', { name: 'Reintentar' })
      server.use(tagsHandlers.remove())
      await user.click(await row('Gramática'))

      await user.click(retry)

      expect(await screen.findByText('Etiqueta «Artículos» eliminada')).toBeInTheDocument()
      expect(screen.getByRole('dialog', { name: 'Etiqueta' })).toBeInTheDocument()
      expect(nameField()).toHaveValue('Gramática')
    })

    async function askToDelete(name: string) {
      const user = await openTag(name)
      await user.click(button('Eliminar etiqueta'))
      return user
    }

    const confirm = () =>
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Eliminar etiqueta' })

    it('says how many entries are affected and goes back on cancel', async () => {
      serve()
      const user = await askToDelete('Artículos')

      const dialog = screen.getByRole('alertdialog', { name: '¿Eliminar «Artículos»?' })
      expect(dialog).toHaveAccessibleDescription(
        'Está en 9 entradas. Seguirá apareciendo en ellas, pero ya no podrás asignarla ni filtrar por ella.',
      )
      await user.click(button('Cancelar'))
      expect(screen.getByRole('dialog', { name: 'Etiqueta' })).toBeInTheDocument()
    })

    it('says that a tag without entries just goes away', async () => {
      serve()
      await askToDelete('Ortografía')

      expect(
        screen.getByText('No está en ninguna entrada. Dejará de aparecer en tus etiquetas.'),
      ).toBeInTheDocument()
    })

    it.each([
      ['deleted', 204],
      ['already gone', 404],
    ])('removes a tag that is %s', async (_, status) => {
      const world = serve()
      server.use(
        status === 404
          ? tagsHandlers.removeNotFound()
          : tagsHandlers.remove((id) => (world.tags = world.tags.filter((tag) => tag.id !== id))),
      )
      const user = await askToDelete('Artículos')
      if (status === 404) world.tags = [grammar]

      await user.click(confirm())

      expect(await screen.findByText('Etiqueta «Artículos» eliminada')).toBeInTheDocument()
      await waitFor(() => {
        expect(rows().join()).not.toContain('Artículos')
      })
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })

    it('keeps the tag when it fails and retries', async () => {
      const world = serve()
      server.use(tagsHandlers.removeError())
      const user = await askToDelete('Artículos')

      await user.click(confirm())

      expect(
        await screen.findByText('No se ha podido eliminar. La etiqueta sigue ahí.'),
      ).toBeInTheDocument()
      expect(rows()).toContain('Artículos, 9 entradas')

      server.use(
        tagsHandlers.remove((id) => (world.tags = world.tags.filter((tag) => tag.id !== id))),
      )
      await user.click(button('Reintentar'))

      expect(await screen.findByText('Etiqueta «Artículos» eliminada')).toBeInTheDocument()
    })
  })
})
