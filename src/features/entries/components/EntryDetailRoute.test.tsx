import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { tagNamed, tagsHandlers } from '@/features/tags'
import { setReducedMotion, setViewport } from '@/shared/test/matchMedia'
import { renderRoutes } from '@/shared/test/render'
import { server } from '@/shared/test/server'
import type { EntryClassSlot } from '../model/entryClassSlot'
import type { EntryReviewSlot } from '../model/entryReviewSlot'
import { EntriesPage } from '../pages/EntriesPage'
import { entriesHandlers, entry, type CapturedEdit } from '../testing/entriesHandlers'
import { EntryDetailRoute } from './EntryDetailRoute'

const today = (hour: number, minute: number) =>
  new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate(),
    hour,
    minute,
  ).toISOString()

const session = {
  id: '5d4a1c1e-6a52-4a39-9a8a-2f6ad2b3c001',
  title: null,
  note: null,
  startedAt: today(9, 0),
  endedAt: today(10, 0),
}

const renderReview: EntryReviewSlot = ({ review }) => (
  <p>
    {review === undefined
      ? 'Repaso cargando'
      : review
        ? `Repaso nivel ${review.level.toString()}`
        : 'Repaso nueva'}
  </p>
)

const renderClass: EntryClassSlot = ({ classSession }) => (
  <p>
    {classSession === undefined
      ? 'Clase cargando'
      : classSession
        ? `Clase ${classSession.id}`
        : 'Sin clase'}
  </p>
)

const complete = entry({
  originalText: 'I have 30 years.',
  correctedText: 'I am 30 years old.',
  explanation: 'Use «to be» for age.',
  tags: [tagNamed('Gramática')],
  pending: false,
  occurredAt: today(18, 20),
})
const pending = entry({
  originalText: 'Everybody were happy.',
  correctedText: 'Everybody was happy.',
  occurredAt: today(18, 10),
})
const third = entry({
  originalText: 'She go to school.',
  correctedText: 'She goes to school.',
  occurredAt: today(18, 0),
})
const entries = [complete, pending, third]

function renderDetail(path: string) {
  return renderRoutes(
    [
      {
        path: '/',
        element: <EntriesPage />,
        children: [
          {
            path: 'entradas/:id',
            element: <EntryDetailRoute renderClass={renderClass} renderReview={renderReview} />,
          },
        ],
      },
    ],
    path,
  )
}

function serveDetail(id: string, classSession: typeof session | null = session) {
  const found = entries.find((candidate) => candidate.id === id)
  server.use(
    entriesHandlers.detail(() => ({ entry: found ?? complete, classSession, review: null })),
  )
}

function serveEntries() {
  server.use(
    entriesHandlers.list(entries),
    entriesHandlers.detail((id) => ({
      entry: entries.find((candidate) => candidate.id === id) ?? complete,
      classSession: null,
      review: null,
    })),
  )
}

const columns = () => screen.getAllByRole('columnheader').map((header) => header.textContent)

beforeEach(() => {
  server.use(tagsHandlers.list())
})

describe('entry detail on desktop', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('opens beside the table with the whole entry and highlights its row', async () => {
    server.use(entriesHandlers.list(entries))
    serveDetail(complete.id)
    renderDetail('/')

    await userEvent.click(await screen.findByText('Use «to be» for age.'))

    const panel = await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    expect(panel).toHaveAttribute('aria-modal', 'false')
    expect(within(panel).getByText('Error')).toBeInTheDocument()
    expect(within(panel).getByText(/^Hoy · 18:20$/)).toBeInTheDocument()
    expect(within(panel).getByText('I have 30 years.').tagName).toBe('DEL')
    expect(within(panel).getByRole('heading', { name: 'Cómo se dice' })).toBeInTheDocument()
    expect(within(panel).getByText('Use «to be» for age.')).toBeInTheDocument()
    expect(within(panel).getByText('Gramática')).toBeInTheDocument()
    expect(await within(panel).findByText(`Clase ${session.id}`)).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Entrada anterior (←)' })).toBeDisabled()
    expect(within(panel).getByRole('button', { name: 'Cerrar (Esc)' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /I am 30 years old/ }).closest('tr')).toHaveClass(
      /selected/,
    )
  })

  it('shows the explanation in full and the notices of a pending entry', async () => {
    const long = Array.from({ length: 10 }, (_, line) => `Línea ${String(line + 1)}`).join('\n')
    server.use(entriesHandlers.list([{ ...complete, explanation: long }, pending]))
    server.use(
      entriesHandlers.detail(() => ({
        entry: { ...complete, explanation: long },
        classSession: null,
        review: null,
      })),
    )
    const { router } = renderDetail(`/entradas/${complete.id}`)

    expect((await screen.findAllByText(/Línea 10/)).at(-1)?.textContent).toContain(
      'Línea 1\nLínea 2',
    )
    expect(screen.getByText('Sin clase')).toBeInTheDocument()

    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    await act(() => router.navigate(`/entradas/${pending.id}`))
    expect(await screen.findByRole('button', { name: 'Añadir explicación' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Añadir etiquetas' })).toBeInTheDocument()
  })

  it('opens the editor on the missing field from its action', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    renderDetail(`/entradas/${pending.id}`)

    await userEvent.click(await screen.findByRole('button', { name: 'Añadir explicación' }))
    expect(screen.getByLabelText(/Explicación/)).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Añadir etiquetas' }))
    const tags = within(await screen.findByRole('group', { name: 'Etiquetas' })).getAllByRole(
      'button',
    )
    await waitFor(() => {
      expect(tags[0]).toHaveFocus()
    })
  })

  it('titles the blocks in normal case', async () => {
    server.use(entriesHandlers.list(entries))
    serveDetail(complete.id)
    renderDetail(`/entradas/${complete.id}`)

    const title = await screen.findByRole('heading', { name: 'Explicación' })
    expect(title).toHaveTextContent(/^Explicación$/)
    expect(title.className).not.toMatch(/upper/i)
  })

  it('moves between the entries of the list without adding steps to the history', async () => {
    serveEntries()
    const { router } = renderDetail('/')
    await userEvent.click(await screen.findByRole('link', { name: /Everybody was happy/ }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Entrada siguiente (→)' })).toBeEnabled()
    })

    await userEvent.click(screen.getByRole('button', { name: 'Entrada siguiente (→)' }))
    expect(router.state.location.pathname).toBe(`/entradas/${third.id}`)
    await userEvent.keyboard('{ArrowLeft}')
    expect(router.state.location.pathname).toBe(`/entradas/${pending.id}`)
    await userEvent.keyboard('{ArrowLeft}')
    expect(router.state.location.pathname).toBe(`/entradas/${complete.id}`)
    expect(screen.getByRole('button', { name: 'Entrada anterior (←)' })).toBeDisabled()

    await act(() => router.navigate(-1))
    expect(router.state.location.pathname).toBe('/')
    expect(screen.queryByRole('dialog', { name: 'Detalle de la entrada' })).not.toBeInTheDocument()
  })

  it('disables next on the last entry and ignores the arrow', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: third, classSession: null, review: null })))
    const { router } = renderDetail(`/entradas/${third.id}`)
    await screen.findByText('She go to school.')

    expect(screen.getByRole('button', { name: 'Entrada siguiente (→)' })).toBeDisabled()
    await userEvent.keyboard('{ArrowRight}')

    expect(router.state.location.pathname).toBe(`/entradas/${third.id}`)
  })

  it('loads the next batch from the last loaded entry', async () => {
    const many = Array.from({ length: 45 }, (_, index) =>
      entry({ originalText: `Frase ${String(index)}`, occurredAt: today(12, 0) }),
    )
    server.use(entriesHandlers.list(many))
    const [last, firstOfNext] = [many[19] ?? complete, many[20] ?? complete]
    server.use(entriesHandlers.detail(() => ({ entry: last, classSession: null, review: null })))
    const { router } = renderDetail(`/entradas/${last.id}`)
    await screen.findByRole('button', { name: 'Entrada siguiente (→)' })
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Entrada siguiente (→)' })).toBeEnabled()
    })

    await userEvent.click(screen.getByRole('button', { name: 'Entrada siguiente (→)' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe(`/entradas/${firstOfNext.id}`)
    })
  })

  it('closes with Esc and leaves Registros as it was', async () => {
    server.use(entriesHandlers.list(entries))
    serveDetail(complete.id)
    const { router } = renderDetail(`/entradas/${complete.id}`)
    await screen.findByRole('dialog', { name: 'Detalle de la entrada' })

    await userEvent.keyboard('{Escape}')

    expect(router.state.location.pathname).toBe('/')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('row').some((row) => row.className.includes('selected'))).toBe(false)
    expect(columns()).toEqual([
      'Fecha',
      'Tipo',
      'Lo que dije',
      'Cómo se dice',
      'Etiquetas',
      'Acciones',
    ])
  })

  it('splits the screen: the table keeps three columns beside the panel', async () => {
    server.use(entriesHandlers.list(entries))
    serveDetail(complete.id)
    renderDetail('/')
    expect(await screen.findByRole('columnheader', { name: 'Etiquetas' })).toBeInTheDocument()

    await userEvent.click(await screen.findByText('Use «to be» for age.'))

    const panel = await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    expect(columns()).toEqual(['Fecha', 'Lo que dije', 'Cómo se dice'])
    const row = screen.getByRole('link', { name: /I am 30 years old/ }).closest('tr')
    expect(within(row ?? document.body).getByText('Error')).toBeInTheDocument()
    expect(document.querySelector('[class*="scrim"]')).not.toBeInTheDocument()
    expect(panel).toHaveAttribute('aria-modal', 'false')
  })

  it('asks for a new request when the entry no longer exists and closes', async () => {
    server.use(entriesHandlers.list(entries), entriesHandlers.detailNotFound())
    const { router } = renderDetail(`/entradas/${complete.id}`)

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/')
    })
  })
})

describe('entry detail on a medium screen', () => {
  beforeEach(() => {
    setViewport('medium')
  })

  it('opens over the dimmed table and closes from the scrim', async () => {
    server.use(entriesHandlers.list(entries))
    serveDetail(complete.id)
    const { router } = renderDetail(`/entradas/${complete.id}`)

    const panel = await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    expect(panel).toHaveAttribute('aria-modal', 'true')
    expect(columns()).toContain('Etiquetas')

    fireEvent.click(document.querySelector('[class*="scrim"]') ?? document.body)

    expect(router.state.location.pathname).toBe('/')
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})

describe('loading and failure', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('shows skeletons while a directly opened entry arrives', async () => {
    server.use(entriesHandlers.listPending(), entriesHandlers.detailPending())
    renderDetail(`/entradas/${complete.id}`)

    expect(await screen.findByText('Cargando la entrada…')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cerrar (Esc)' })).toBeInTheDocument()
  })

  it('offers to retry when the entry cannot be loaded', async () => {
    server.use(entriesHandlers.list(entries), entriesHandlers.detailUnavailable())
    renderDetail(`/entradas/${complete.id}`)

    expect(await screen.findByText('No se ha podido cargar la entrada')).toBeInTheDocument()
    server.use(
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    const panel = await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    expect(within(panel).getByText('Use «to be» for age.')).toBeInTheDocument()
  })
})

describe('editing in place', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  async function openEditor(target = pending, onEdit?: (edit: CapturedEdit) => void) {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: target, classSession: null, review: null })))
    server.use(entriesHandlers.edited(target, onEdit))
    const view = renderDetail(`/entradas/${target.id}`)
    await screen.findByText(target.originalText)
    await userEvent.click(screen.getByRole('button', { name: 'Editar entrada' }))
    return view
  }

  it('turns the detail into the form with the cursor in the explanation', async () => {
    await openEditor()

    const panel = screen.getByRole('dialog', { name: 'Editar entrada' })
    expect(within(panel).getByRole('heading', { name: 'Editar entrada' })).toBeInTheDocument()
    expect(within(panel).getByLabelText('Lo que dije')).toHaveValue('Everybody were happy.')
    expect(within(panel).getByLabelText('Cómo se dice')).toBeInTheDocument()
    expect(within(panel).getByLabelText(/Explicación/)).toHaveFocus()
    expect(
      within(panel).getByRole('button', { name: 'Cancelar la edición (Esc)' }),
    ).toBeInTheDocument()
    expect(
      within(panel).queryByRole('button', { name: /Entrada siguiente/ }),
    ).not.toBeInTheDocument()
    expect(within(panel).queryByLabelText(/Clase/)).not.toBeInTheDocument()
  })

  it('shows the shortcuts in the tooltips without drawing any key', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    renderDetail(`/entradas/${pending.id}`)
    await screen.findByText(pending.originalText)

    const edit = screen.getByRole('button', { name: 'Editar entrada' })
    expect(edit).toHaveAttribute('title', 'Editar entrada (E)')
    expect(edit).toHaveAttribute('aria-keyshortcuts', 'E')

    await userEvent.click(edit)

    const panel = screen.getByRole('dialog', { name: 'Editar entrada' })
    expect(within(panel).getByRole('button', { name: 'Cancelar' })).toHaveAttribute(
      'title',
      'Cancelar (Esc)',
    )
    expect(within(panel).getByRole('button', { name: 'Guardar cambios' })).toHaveAttribute(
      'title',
      'Guardar cambios (Ctrl+Enter)',
    )
    expect(panel.querySelector('kbd')).toBeNull()
  })

  it('opens with the E key and saves only what changed', async () => {
    const edits: CapturedEdit[] = []
    server.use(entriesHandlers.list(entries))
    server.use(
      entriesHandlers.detail(() => ({
        entry: edits.length
          ? {
              ...pending,
              explanation: 'Plural subject',
              tags: [tagNamed('Gramática')],
              pending: false,
            }
          : pending,
        classSession: null,
        review: null,
      })),
    )
    server.use(entriesHandlers.edited(pending, (edit) => edits.push(edit)))
    renderDetail(`/entradas/${pending.id}`)
    await screen.findByText('Everybody were happy.')

    await userEvent.keyboard('e')
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Plural subject')
    await userEvent.click(screen.getByRole('button', { name: 'Gramática' }))
    await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))

    expect(await screen.findByText('Cambios guardados')).toHaveAttribute('role', 'status')
    expect(edits).toHaveLength(1)
    expect(Object.keys(edits[0]?.body ?? {}).sort()).toEqual(['explanation', 'tagIds'])
    expect(screen.getByText('Plural subject')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Detalle de la entrada' })).toBeInTheDocument()
  })

  it('saves with Ctrl+Enter and not with Enter', async () => {
    const edits: CapturedEdit[] = []
    await openEditor(pending, (edit) => edits.push(edit))

    await userEvent.type(screen.getByLabelText(/Explicación/), 'Uno{Enter}Dos')
    expect(screen.getByLabelText(/Explicación/)).toHaveValue('Uno\nDos')
    expect(edits).toHaveLength(0)

    await userEvent.keyboard('{Control>}{Enter}{/Control}')

    await waitFor(() => {
      expect(edits).toHaveLength(1)
    })
  })

  it('goes back to reading without a request when nothing changed', async () => {
    const edits: CapturedEdit[] = []
    await openEditor(pending, (edit) => edits.push(edit))

    await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))

    expect(await screen.findByRole('dialog', { name: 'Detalle de la entrada' })).toBeInTheDocument()
    expect(edits).toHaveLength(0)
    expect(screen.queryByText('Cambios guardados')).not.toBeInTheDocument()
  })

  it('marks the required fields without asking the server', async () => {
    const edits: CapturedEdit[] = []
    await openEditor(pending, (edit) => edits.push(edit))

    await userEvent.clear(screen.getByLabelText('Cómo se dice'))
    await userEvent.clear(screen.getByLabelText('Lo que dije'))
    await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))

    expect(screen.getByText('Escribe la forma correcta')).toBeInTheDocument()
    expect(screen.getByText('Escribe lo que dijiste')).toBeInTheDocument()
    expect(screen.getByLabelText('Lo que dije')).toHaveFocus()
    expect(edits).toHaveLength(0)
  })

  it('goes back to reading without asking when Cancel finds no changes', async () => {
    await openEditor()

    await userEvent.click(screen.getByRole('button', { name: /^Cancelar$/ }))

    expect(screen.getByRole('dialog', { name: 'Detalle de la entrada' })).toBeInTheDocument()
    expect(screen.queryByText('¿Descartar los cambios?')).not.toBeInTheDocument()
  })

  it('keeps what was written when the changes are not discarded', async () => {
    await openEditor()
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')

    await userEvent.keyboard('{Escape}')
    const dialog = screen.getByRole('alertdialog', { name: '¿Descartar los cambios?' })
    expect(
      within(dialog).getByText('Lo que has cambiado en esta entrada no se ha guardado.'),
    ).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Seguir editando' })).toHaveFocus()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Seguir editando' }))

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/Explicación/)).toHaveValue('Algo')
  })

  it('discards the changes and goes back to reading', async () => {
    await openEditor()
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')

    await userEvent.click(screen.getByRole('button', { name: /^Cancelar$/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))

    expect(screen.getByRole('dialog', { name: 'Detalle de la entrada' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Añadir explicación' })).toBeInTheDocument()
  })

  it('asks before another row or closing replaces what is being edited', async () => {
    const { router } = await openEditor()
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')

    await userEvent.click(screen.getByRole('link', { name: /She goes to school/ }))
    expect(screen.getByRole('alertdialog', { name: '¿Descartar los cambios?' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/entradas/${pending.id}`)

    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(router.state.location.pathname).toBe(`/entradas/${third.id}`)
  })

  it('keeps the form and offers to retry when saving fails', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    server.use(entriesHandlers.editOffline())
    renderDetail(`/entradas/${pending.id}`)
    await screen.findByText('Everybody were happy.')
    await userEvent.click(screen.getByRole('button', { name: 'Editar entrada' }))
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')
    await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se han podido guardar los cambios.',
    )
    expect(screen.getByLabelText(/Explicación/)).toHaveValue('Algo')

    server.use(entriesHandlers.edited(pending))
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Cambios guardados')).toHaveAttribute('role', 'status')
  })

  it('closes with a notice when the entry disappeared while editing', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    server.use(entriesHandlers.editNotFound())
    const { router } = renderDetail(`/entradas/${pending.id}`)
    await screen.findByText('Everybody were happy.')
    await userEvent.click(screen.getByRole('button', { name: 'Editar entrada' }))
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')
    await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))

    expect(await screen.findByText('Esta entrada ya no existe.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('type and deletion', () => {
  beforeEach(() => {
    setViewport('desktop')
  })

  it('turns an error into an improvement from the edit form', async () => {
    const edits: CapturedEdit[] = []
    server.use(
      entriesHandlers.list(entries),
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    server.use(entriesHandlers.edited(complete, (edit) => edits.push(edit)))
    renderDetail(`/entradas/${complete.id}`)
    await screen.findByRole('button', { name: 'Editar entrada' })
    await userEvent.click(screen.getByRole('button', { name: 'Editar entrada' }))

    const types = screen.getByRole('radiogroup', { name: 'Tipo de entrada' })
    expect(within(types).getByRole('radio', { name: 'Error' })).toBeChecked()
    expect(screen.getByLabelText('Cómo se dice')).toBeInTheDocument()
    await userEvent.click(within(types).getByRole('radio', { name: 'Mejora' }))
    expect(screen.getByLabelText('Cómo sonaría más natural')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog', { name: '¿Descartar los cambios?' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Seguir editando' }))
    await userEvent.click(screen.getByRole('button', { name: /Guardar cambios/ }))

    await waitFor(() => {
      expect(edits[0]?.body).toEqual({ type: 'IMPROVEMENT' })
    })
  })

  it('shows an improvement as such', async () => {
    const improvement = { ...complete, type: 'IMPROVEMENT' as const }
    server.use(
      entriesHandlers.list([improvement]),
      entriesHandlers.detail(() => ({ entry: improvement, classSession: null, review: null })),
    )
    renderDetail(`/entradas/${improvement.id}`)

    await screen.findByText('Mejora', { selector: 'span' })
    const panel = screen.getByRole('dialog', { name: 'Detalle de la entrada' })
    expect(within(panel).getByText('Mejora')).toBeInTheDocument()
    expect(
      within(panel).getByRole('heading', { name: 'Cómo sonaría más natural' }),
    ).toBeInTheDocument()
    expect(within(panel).getByText('I have 30 years.').tagName).not.toBe('DEL')
  })

  it('deletes without asking, closes the detail and offers to undo', async () => {
    const deleted: string[] = []
    server.use(
      entriesHandlers.list(entries),
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    server.use(entriesHandlers.remove((id) => deleted.push(id)))
    const { router } = renderDetail(`/entradas/${complete.id}`)
    await screen.findByRole('button', { name: 'Eliminar' })

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Entrada eliminada')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Deshacer' })).toBeInTheDocument()
    expect(deleted).toEqual([complete.id])
    expect(router.state.location.pathname).toBe('/')
    expect(screen.queryByRole('dialog', { name: 'Detalle de la entrada' })).not.toBeInTheDocument()
  })

  it('names the delete button in full on mobile', async () => {
    setViewport('mobile')
    server.use(
      entriesHandlers.list(entries),
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    renderDetail(`/entradas/${complete.id}`)

    expect(await screen.findByRole('button', { name: 'Eliminar entrada' })).toBeInTheDocument()
  })
})

describe('entry detail on mobile', () => {
  it('opens as a modal sheet and closes with the close button', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    const { router } = renderDetail('/')

    await userEvent.click(
      await screen.findByRole('link', { name: /Ver el detalle: I am 30 years old/ }),
    )

    const sheet = await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    expect(sheet).toHaveAttribute('open')
    expect(within(sheet).getByRole('button', { name: 'Entrada anterior' })).toBeDisabled()
    expect(within(sheet).queryByText('E')).not.toBeInTheDocument()
    await userEvent.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(router.state.location.pathname).toBe('/')
  })

  it('closes when the backdrop is tapped', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    const { router } = renderDetail(`/entradas/${complete.id}`)
    const sheet = await screen.findByRole('dialog', { name: 'Detalle de la entrada' })

    fireEvent.click(sheet)

    expect(router.state.location.pathname).toBe('/')
  })

  it('does not change entry with the keyboard shortcuts', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    const { router } = renderDetail(`/entradas/${pending.id}`)
    await screen.findByText('Everybody were happy.')

    await userEvent.keyboard('{ArrowRight}e')

    expect(router.state.location.pathname).toBe(`/entradas/${pending.id}`)
    expect(screen.queryByLabelText('Lo que dije')).not.toBeInTheDocument()
  })
})

describe('with motion', () => {
  beforeEach(() => {
    setReducedMotion(false)
  })

  const leaving = () => document.querySelector('[data-detail="closing"]')

  it('keeps the desktop panel while it leaves and then removes it', async () => {
    setViewport('desktop')
    server.use(entriesHandlers.list(entries))
    serveDetail(complete.id)
    const { router } = renderDetail(`/entradas/${complete.id}`)
    await screen.findByText('Use «to be» for age.')
    const panel = screen.getByRole('dialog', { name: 'Detalle de la entrada' })

    await userEvent.keyboard('{Escape}')

    expect(router.state.location.pathname).toBe('/')
    expect(leaving()).toContainElement(panel)
    expect(leaving()).toHaveAttribute('inert')
    expect(columns()).toContain('Etiquetas')
    await waitFor(() => {
      expect(panel).not.toBeInTheDocument()
    })
    expect(leaving()).toBeNull()
  })

  it('keeps the mobile sheet while it slides down', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(
      entriesHandlers.detail(() => ({ entry: complete, classSession: null, review: null })),
    )
    renderDetail(`/entradas/${complete.id}`)
    await screen.findByText('Use «to be» for age.')
    const sheet = screen.getByRole('dialog', { name: 'Detalle de la entrada' })

    await userEvent.click(within(sheet).getByRole('button', { name: 'Cerrar' }))

    expect(leaving()).toContainElement(sheet)
    await waitFor(() => {
      expect(sheet).not.toBeInTheDocument()
    })
  })

  it('does not animate again when the panel changes to another entry', async () => {
    setViewport('desktop')
    serveEntries()
    renderDetail(`/entradas/${complete.id}`)
    await screen.findByRole('dialog', { name: 'Detalle de la entrada' })
    await waitFor(() => {
      expect(document.querySelector('[data-detail="open"]')).toBeInTheDocument()
    })

    await userEvent.click(screen.getByRole('link', { name: /She goes to school/ }))

    expect(document.querySelector('[data-detail="open"]')).toBeInTheDocument()
  })

  it('lets the discard card leave inside the panel', async () => {
    setViewport('desktop')
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    renderDetail(`/entradas/${pending.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Editar entrada' }))
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')
    await userEvent.keyboard('{Escape}')
    const card = screen.getByRole('alertdialog', { name: '¿Descartar los cambios?' })

    await userEvent.click(within(card).getByRole('button', { name: 'Seguir editando' }))

    expect(card.parentElement).toHaveAttribute('data-closing')
    expect(card.parentElement).toHaveAttribute('inert')
    await waitFor(() => {
      expect(card).not.toBeInTheDocument()
    })
  })

  it('lets the discard dialog leave on mobile', async () => {
    server.use(entriesHandlers.list(entries))
    server.use(entriesHandlers.detail(() => ({ entry: pending, classSession: null, review: null })))
    renderDetail(`/entradas/${pending.id}`)
    await userEvent.click(await screen.findByRole('button', { name: 'Editar entrada' }))
    await userEvent.type(screen.getByLabelText(/Explicación/), 'Algo')
    await userEvent.click(screen.getByRole('button', { name: /^Cancelar$/ }))
    const dialog = screen.getByRole('alertdialog', { name: '¿Descartar los cambios?' })

    await userEvent.click(within(dialog).getByRole('button', { name: 'Seguir editando' }))

    expect(dialog).toHaveAttribute('data-closing')
    expect(dialog).toHaveAttribute('open')
    await waitFor(() => {
      expect(dialog).not.toBeInTheDocument()
    })
  })
})
