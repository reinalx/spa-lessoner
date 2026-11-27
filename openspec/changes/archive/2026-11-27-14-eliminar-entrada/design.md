## Context

- Contrato de reinalx/mic-lessoner#43 (`43-eliminar-entrada`, design §1):

  | Operación | Respuesta |
  |---|---|
  | `DELETE /api/entries/{id}` (`deleteEntry`) | `204` · `400` · `401` · `403` · `404` `ENTRY_NOT_FOUND` |
  | `POST /api/entries/{id}/restore` (`restoreEntry`) | `200` `Entry` · `400` · `401` · `403` · `404` `ENTRY_NOT_FOUND` |

  Repetir cualquiera de las dos sobre el mismo estado vuelve a responder bien. Solo la última entrada eliminada se puede
  recuperar.
- `shared/ui/ToastProvider`: una región fija `role="status"` con avisos apilados (`neutral`, `success`, `error`), 5 s
  por defecto o `duration`, y una acción opcional; si la acción se llama «Deshacer» lleva el icono `undo`. Ya se usa
  así en `useEntryMovedNotice` (#24). La región está a `--bottom-nav-height + 16px` del borde inferior en móvil, la
  misma altura que el botón flotante «Añadir» (`AppLayout .action`), y centrada en el área principal en escritorio.
- `features/README.md`: toda mutación de entradas llama a `invalidateDependentQueries(queryClient, 'entries')`; las
  consultas de otras features que dependen de entradas declaran `dependsOn: ['entries']` (clase en curso, entradas y
  resumen de una clase, listado de clases, etiquetas; #13 y las métricas lo harán igual).
- De reinalx/spa-lessoner#17 (`17-ver-entradas-tabla`, aún sin mergear): `EntryOptions` (menú ⋮ con «Editar
  entrada» y `children` para más elementos), `EntryLogCard`, `EntryLogTable`, la clave
  `[...entriesQueryKeys.all, 'list', …]` con `InfiniteData<EntryPage>` y `entryDetailPath`/`ENTRY_DETAIL_PATH`
  (`/entradas/:id`).
- De reinalx/spa-lessoner#20 (`20-ver-detalle-entrada`, design §10): su PR 2 pone «Eliminar entrada» / «Eliminar» en
  el pie del detalle y «llama a la acción de eliminar con "Entrada eliminada · Deshacer" que aporte #14 y cierra el
  detalle». Su `useEntryDetail` cierra el detalle sin aviso si la entrada da `404`.
- `EditEntrySheet` (#12) se abre desde «Editar entrada» del menú ⋮ y desde el lápiz de las entradas de una clase
  (`EditEntryButton`, también en modo «completar»). En escritorio la misma hoja es un diálogo centrado.
- `Icon` no tiene papelera.

## Goals / Non-Goals

**Goals:**
- Una sola acción de eliminar (`useDeleteEntry`) con su aviso, sus errores y su deshacer, que usan el menú ⋮, `Supr`,
  la hoja y el detalle de #20.
- Trasladar las mesas `H41-*` sin añadir nada: textos, colores, icono, posición y duración del aviso.

**Non-Goals:**
- Borrado optimista (ver §2).
- Cambiar el menú ⋮ o la hoja «Editar entrada» más allá del elemento nuevo.

## Decisions

### 1. API y mocks

- `api/entriesApi.ts`: `deleteEntry(id)` con `apiClient.DELETE('/entries/{id}')` y `restoreEntry(id): Promise<Entry>`
  con `apiClient.POST('/entries/{id}/restore')`. `ApiError` ya trae `status` y `code`.
- `testing/entriesHandlers.ts`: `remove(onDelete?)` (`204`), `removeGone` (`404 ENTRY_NOT_FOUND`),
  `removeUnavailable` (`HttpResponse.error()`), `restore(entry)` (`200`) y `restoreUnavailable`.

### 2. `useDeleteEntry` (`hooks/useDeleteEntry.ts`, exportado en `index.ts`)

Devuelve `deleteEntry(entry: Entry)`. Mutación con `networkMode: 'always'` (como la edición), para que sin conexión
falle al momento.

- **Sin borrado optimista**: la entrada se quita cuando el servidor responde `204`. Así, si falla, «La entrada sigue
  ahí» es literal: nunca llega a desaparecer y volver. La espera es la de una petición corta.
- **Al confirmar** (`204`):
  1. `queryClient.setQueriesData` sobre las listas de `entries` (`InfiniteData<EntryPage>` de #17) con
     `withoutEntry(data, id)` (`model/entryRemoval.ts`): quita la entrada de su página y resta uno a `totalElements`,
     para que desaparezca sin esperar a la recarga; `removeQueries` del detalle de esa entrada si existe (#20).
  2. `invalidateDependentQueries(queryClient, 'entries')`: clase, contadores, pendientes, listado de clases,
     etiquetas y métricas se vuelven a pedir.
  3. Si la URL es `entryDetailPath(id)` de esa entrada (`useMatch(ENTRY_DETAIL_PATH)`), `navigate('/', { replace:
     true })`: el detalle se cierra aunque se elimine con `Supr` o desde el menú de su fila. #20 solo llama a
     `deleteEntry(entry)`.
  4. `toast.show({ key: 'entry-deletion', message: 'Entrada eliminada', action: { label: 'Deshacer', onClick: undo },
     duration: 6000 })`.
- **Deshacer**: `restoreEntry(id)` → `invalidateDependentQueries(..., 'entries')`; la entrada vuelve a su sitio con el
  orden del servidor. Si falla: `404` → «Esta entrada ya no existe.»; cualquier otro error →
  `toast.show({ key: 'entry-deletion', tone: 'error', message: 'No se ha podido deshacer. La entrada sigue eliminada.',
  action: { label: 'Reintentar', onClick: undo } })`.
- **Error al eliminar**: `ENTRY_NOT_FOUND` → mismo tratamiento que al confirmar (pasos 1 a 3) y
  `toast.show({ message: 'Esta entrada ya no existe.' })`, el texto que ya usa la edición (#12) cuando la entrada ha
  desaparecido; cualquier otro error → `toast.show({ key: 'entry-deletion', tone: 'error', message: 'No se ha podido
  eliminar. La entrada sigue ahí.', action: { label: 'Reintentar', onClick: () => deleteEntry(entry) } })`.
- El aviso vive en `ToastProvider`, fuera del menú, la hoja o el detalle que lo lanzan: sigue visible y «Deshacer»
  funciona aunque se cierren o se cambie de pantalla.
- La regla «la anterior queda eliminada definitivamente» la cumplen juntos el servidor (purga la anterior al eliminar
  otra) y el aviso (la misma `key` reemplaza el aviso anterior, así que su «Deshacer» deja de existir).

### 3. Aviso del sistema base (`shared/ui`)

- `ToastOptions.key?: string`: si hay un aviso visible con la misma clave, se sustituye (en su sitio) y su temporizador
  empieza de nuevo. Sin `key`, como hasta ahora.
- Tono `error` (`H41-ErrorEliminar-movil`): cada aviso de error lleva `role="alert"` (los demás siguen en la región
  `status`); fondo `--color-error-bg`, texto `--color-error-ink` 15/600, borde `0 0 0 1px var(--color-error-line)` en
  lugar de la sombra elevada, y su acción en `--color-error-ink`, 700, subrayada.
- Neutro (`H41-Eliminada-movil`): sin cambios; «Deshacer» ya es amarillo (`--color-marker`), 700, con `undo` de 18 px.
- Posición de la región, como en las mesas y para todos los avisos:
  - Móvil: `bottom: calc(var(--bottom-nav-height) + var(--space-4) + 52px + 12px + env(safe-area-inset-bottom))`,
    12 px por encima del botón flotante «Añadir» (52 px de alto), con 16 px a los lados (`H41-Eliminada-movil`). Hoy el
    aviso tapa el botón.
  - Escritorio (≥ 900 px): `right: 32px; bottom: 32px`, alineado a la derecha y con el ancho de su contenido
    (`gap: 16px`, `padding: 0 8px 0 18px`), como `H41-Eliminada-escritorio`.
- Alternativa descartada: un aviso propio para eliminar. La historia pide «el aviso del sistema base», y #24 ya usa ese
  aviso con «Deshacer».

### 4. Dónde se elimina

- **`DeleteEntryMenuItem`** (en `EntryOptions` de #17, como `children`): `MenuItem` con `label="Eliminar entrada"` y
  clase de peligro (`--color-danger`, 600). En móvil, icono `trash` de 20 px (`H41-Menu-movil`); en escritorio, sin
  icono y con `<kbd>Supr</kbd>` a la derecha (fondo `--color-paper`, `--color-ink-soft`, 12 px, `padding: 2px 6px`,
  radio 6; `H41-Tabla-escritorio`). `MenuItem` gana un `trailing?: ReactNode` y un `tone?: 'danger'`. Al elegirlo:
  `close()` y `deleteEntry(entry)`.
- **`Supr`** (`EntryLogTable` de #17): `onKeyDown` en cada `tr`, que recibe también las teclas de su menú abierto. Si
  `event.key === 'Delete'`, sin modificadores ni `repeat`, y `isDeleteShortcut(event)` (`model/deleteShortcut.ts`:
  no se está escribiendo en un campo y no hay `dialog[open]`, reutilizando las comprobaciones de
  `newEntryShortcut.ts`), `preventDefault()` y `deleteEntry(entry)`. Solo en la tabla: las tarjetas de móvil no tienen
  atajo.
- **Hoja «Editar entrada»** (`EditEntrySheet` / `EditEntryForm`, `H41-Editar-movil`): botón bajo las acciones,
  `display: inline-flex; justify-content: center; gap: 8px; min-height: 44px; border-radius: 12px`, transparente,
  `--color-danger`, 15/700, icono `trash` de 18 px; `disabled` mientras `editor.saving`. Al pulsarlo, `onClose()` y
  `deleteEntry(entry)`. Se ve en todas las aperturas de la hoja (menú ⋮, lápiz de la clase y modo «completar»), en
  móvil y en escritorio (en escritorio, la hoja es el diálogo centrado «Editar entrada»), como acordó la propuesta
  funcional v2.
- **Detalle**: lo pone #20 en su PR 2 con `useDeleteEntry`.
- **Icono `trash`** en `Icon`: `M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14`, trazo 2, como en las mesas.

### 5. PRs

Una PR apilada sobre la rama de reinalx/spa-lessoner#17, con `Closes #14`. La PR 2 de #20 va encima de esta (o de
`main` si ya está mergeada).

## Risks / Trade-offs

- [Mover la región de avisos cambia la posición de todos los avisos] → es la posición del sistema base que dibujan las
  mesas `H41-*`; en móvil, además, deja de tapar «Añadir». Se revisan a 390 px y 1280 px los avisos existentes («Cambios
  guardados», «Movida a…», «Clase empezada…»).
- [Sin borrado optimista, la entrada tarda lo que tarde la petición en desaparecer] → es una petición sin cuerpo; a
  cambio, el error nunca hace que la entrada vuelva a aparecer.
- [En teclados de Mac no hay `Supr` (es `fn + ⌫`)] → la mesa pide `Supr`; `Backspace` no se añade para no eliminar al
  pulsar «borrar» por costumbre. El menú ⋮ sigue disponible.
- [Depende de #17 sin mergear] → se apila sobre su rama; si #17 cambia `EntryOptions`, se rebasa con `--onto`.
- [El «Reintentar» del error al deshacer funciona mientras no se elimine otra entrada] → es la regla de la historia; si
  ya no se puede, responde `404` y sale «Esta entrada ya no existe.».
