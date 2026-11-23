## Context

- **#20 (ya en `main`)**: el resumen de clase completa sus pendientes con `CompletePendingSheet` (`Sheet size="full"`,
  «1 de N», barra, `PendingEntryStep`) y `pendingQueue` (ordena por `occurredAt` ascendente), todo en
  `features/class-sessions`. `PendingEntryStep` usa `useEntryEditor`, `EntryPhrases`, `ExplanationField`,
  `TagPicker`, `pendingGaps` y `FailureNotice`; `onSaved` es `useRecordEditedEntry(classSessionId)`, que actualiza las
  cachés de la clase. `pendingLabel(count)` ya da «1 entrada pendiente» / «Le falta…» y «N entradas pendientes» /
  «Les falta…».
- `useEntryEditor.submit` llama a `invalidateDependentQueries(queryClient, 'entries')` tras cada guardado, y el alta
  (#11) y el borrado (#41) hacen lo mismo. #61 guarda desde el detalle con «Editar entrada» y guardado explícito, con el
  mismo `PATCH` y la misma invalidación.
- `entries`: `EntryPhrases` (cabecera con `EntryKindBadge`, «Pendiente» y la hora), `formatEntryDateTime` («jue 8 oct ·
  20:02»), `entryKind` (todo «error» hasta reinalx/spa-lessoner#10), `missingLabel` (textos de la tarjeta de la clase
  en curso, «Faltan la explicación y las etiquetas», que no coinciden con H38).
- `class-sessions`: `useClassSessionLabel(id)` (sesión desde la caché o el resumen), `displayTitle`, `defaultTitle`
  («Clase del jue 8 oct»).
- `shared/ui`: `Sheet` (`size="full"`: pantalla completa en móvil, diálogo de 640 px desde 900 px), `Badge`
  (`pending`), `Button`, `Skeleton`, `useToast` (tonos `neutral`, `success`, `error`; sin icono salvo «Deshacer»),
  `DESKTOP_QUERY`, `useMediaQuery`.
- `app/layout`: `AppLayout` pinta la barra inferior (móvil) / menú lateral (escritorio) desde `NAVIGATION`, el botón
  «Añadir» (`primaryAction`) y el título; `RouteHandle` con `ownHeader`. La barra y «Añadir» están en todas las rutas.
- **Sobre lo que se apila, reinalx/spa-lessoner#17** (`17-ver-entradas-tabla`): `listEntries(criteria, { page, size })`,
  `EntryListCriteria` (vacío) y `entryListKey(criteria)`, `flattenEntryPages`, `nextEntryPage`, `EntriesPage` con hueco
  `banner`, `LoadFailure` (`block`/`inline`) en `shared/ui`, «Registros» activa en `/` y `/entradas/*`, y handlers de
  MSW del listado.
- **Contrato de reinalx/mic-lessoner#40** (`40-pendientes-completar`, design §1):

  | Operación | Parámetros | Respuesta |
  |---|---|---|
  | `GET /api/entries` (`listEntries`) | `page`, `size` (1..50) · `pending` (`boolean`, opcional) | `200` `EntryPage` en el orden de #54 (más reciente primero) · `400` `VALIDATION_ERROR` · `401` |
  | `GET /api/entries/pending/count` (`countPendingEntries`) | — | `200` `PendingEntryCount { count }` · `401` |

## Goals / Non-Goals

**Goals:**
- Trasladar las mesas `H38-*` (y `H19-Completar-movil` con `origen="pendientes"`) sin añadir ni quitar nada: textos,
  orden, colores, tamaños y estados.
- Reutilizar el flujo de #20 en lugar de duplicarlo, sin cambiar su comportamiento en el resumen de clase.
- Dejar el criterio `pending` del listado listo para #55.

**Non-Goals:**
- Todo lo que el proposal deja fuera de alcance.
- Cambiar `missingLabel`, `PendingEntriesCard` o la tarjeta de la clase en curso.

## Decisions

### 1. Datos

- `api/entriesApi.ts`: `countPendingEntries()` (`apiClient.GET('/entries/pending/count')`) y el tipo
  `PendingEntryCount`. `EntryListCriteria` (#17) gana `pending?: boolean`, que `entryListQuery` pasa como parámetro.
  #55 lo usará en Registros.
- `model/pendingEntries.ts`:
  - `pendingCountKey = [...entriesQueryKeys.all, 'pending', 'count']`.
  - `PENDING_PAGE_SIZE = 50` (el máximo del contrato) y la clave `entryListKey({ pending: true })` con ese tamaño.
  - `oldestFirst(pages)`: `flattenEntryPages(pages).reverse()`. El servidor ordena por `occurredAt`, `createdAt` e `id`
    descendentes (orden total), así que el inverso es exactamente de la más antigua a la más reciente.
- `hooks/usePendingCount.ts`: `useQuery` con `pendingCountKey`, `staleTime: 30_000`. Al colgar de `['entries']`, las
  invalidaciones de alta, edición y borrado lo vuelven a pedir.
- `hooks/usePendingEntries.ts`: `useInfiniteQuery` sobre `listEntries({ pending: true }, { page, size: 50 })` que pide
  la página siguiente mientras haya (`useEffect` con `hasNextPage && !isFetchingNextPage → fetchNextPage()`). Devuelve
  `{ status: 'loading' | 'error' | 'ready', entries, retry }`; `ready` solo cuando ya no hay más páginas, porque la
  pantalla dice «las más antiguas primero» y el «1 de N» cuenta todas. Un fallo en cualquier página es `error`; `retry`
  vuelve a pedir.
- **Por qué todas las páginas y no carga progresiva**: el diseño no dibuja «cargando más» en `H38-*`, la primera
  entrada visible es la más antigua (la última del servidor) y «Completarlas todas» necesita N. Con `size=50`, lo
  normal es una petición.

### 2. Textos (`model/pendingTexts.ts`)

| Función | 0 | 1 | N |
|---|---|---|---|
| `pendingChip(n)` | «Al día» | «1 pendiente» | «N pendientes» |
| `pendingTabLabel(n)` (sufijo accesible) | — | «, 1 pendiente» | «, N pendientes» |
| `pendingBanner(n)` | — | «1 entrada pendiente» · «Le falta la explicación o las etiquetas» | «N entradas pendientes» · «Les falta la explicación o las etiquetas» |
| `pendingSubtitle(n)` | — | «1 entrada por completar, las más antiguas primero» | «N entradas por completar, las más antiguas primero» |

- El subtítulo es el texto de las mesas (`{{cuenta}} por completar, las más antiguas primero`); la propuesta
  funcional lo resume como «N entradas por completar».
- El singular de la banda reutiliza el de `pendingLabel` de #20 (no está dibujado en `H38-Inicio-movil`).
- Lo que falta, con `pendingGaps` (la explicación en blanco cuenta como que falta): `missingShort(entry)` → «Falta la
  explicación» / «Faltan las etiquetas» / «Faltan explicación y etiquetas» (`H38-Pendientes-movil`) y
  `missingColumn(entry)` → «Explicación» / «Etiquetas» / «Explicación y etiquetas» (`H38-Pendientes-escritorio`).
  `missingLabel` no cambia.

### 3. Navegación (`app/layout` + `entries`)

- `entries` exporta `PendingTabBadge` y `PendingNavChip`, que leen `usePendingCount` y no pintan nada mientras carga
  o si falla.
- `AppLayout` recibe `pendingIndicator?: { badge: ReactNode; chip: ReactNode }` (como `primaryAction` y
  `activeSession`, desde el router) y lo coloca en el elemento `/` de `NAVIGATION`:
  - **Distintivo** (móvil, `H38-Inicio-movil`), dentro del `NavLink`, sobre la píldora del icono (`position:
    relative`): `position: absolute; top: -6px; right: 0; min-width: 18px; height: 18px; padding: 0 5px;
    border-radius: 999px; background: --color-ink; color: #fff; font: 700 11px/18px; box-shadow: 0 0 0 2px #fff`,
    `aria-hidden`, con el número; y un texto solo para lectores con `pendingTabLabel(n)` tras «Registros», que da el
    nombre «Registros, 3 pendientes» de la mesa. Oculto desde 900 px.
  - **Chip** (escritorio, `H38-Pendientes-escritorio` y `H52-Tabla-escritorio`): un `Link` a `/pendientes` hermano del
    `NavLink` (no puede ir dentro de otro enlace), colocado al final de la fila: el elemento de la lista pasa a
    `position: relative`, el `NavLink` reserva el hueco a la derecha y el chip va `position: absolute; right: 12px`,
    centrado en vertical: `min-height: 22px; padding: 0 8px; border-radius: 999px; background: --color-pending-bg;
    color: --color-pending; font: 700 12px` con `pendingChip(n)`. Oculto por debajo de 900 px.
- `isEntriesSection(pathname)`: «Registros» activa en `/`, `/entradas/*` (#17) y `/pendientes`.

### 4. Banda (`PendingBanner`, `H38-Inicio-movil`)

- `Link` a `/pendientes` en el hueco `banner` de `EntriesPage` (#17); el router pasa `<PendingBanner />`. Sin
  pendientes, cargando, con error o desde 900 px (`useMediaQuery(DESKTOP_QUERY)`), no pinta nada.
- Estilo: `margin: 4px 0 8px` dentro del `main` (el gutter de 16 px ya lo da el layout), `display: flex; align-items:
  center; gap: 12px; min-height: 56px; padding: 8px 12px 8px 14px; border-radius: 14px; background:
  --color-pending-bg; color: --color-pending; box-shadow: 0 0 0 1px --color-pending-line`; círculo blanco de 32 px con el icono `edit` de 16 px; título 16 px 700 en
  `--color-ink`; texto 13 px; «Completar» 14 px 700 en `--color-ink`. El nombre accesible es el texto completo.
- Tokens existentes: `--color-pending-bg` (`#FCEFC7`), `--color-pending` (`#7A4E00`) y `--color-pending-line`
  (`#F1DB9B`).

### 5. Ruta y chrome

- `paths.ts` de entries: `PENDING_ENTRIES_PATH = '/pendientes'`.
- Router: `{ path: 'pendientes', handle: { title: 'Pendientes', ownHeader: true, mobileChrome: 'hidden' }, element:
  <PendingEntriesPage renderStamp={(entry) => <PendingEntryStamp entry={entry} />} /> }`.
- `RouteHandle.mobileChrome?: 'hidden'`: por debajo de 900 px `AppLayout` oculta la barra inferior y «Añadir» y quita
  el relleno inferior que les reserva `main`, como `H38-Pendientes-movil` (que no los dibuja). En escritorio no cambia
  nada (`H38-Pendientes-escritorio` dibuja el menú lateral y «Nueva entrada»). Los avisos bajan a 32 px del borde
  (`H38-Pendientes-movil`, `hayAviso`): `AppLayout` pone `data-mobile-chrome="hidden"` en el layout y la región de
  avisos usa `bottom: var(--toast-offset, …)`, que el layout redefine.

### 6. Página «Pendientes» (`pages/PendingEntriesPage.tsx`)

- Elige móvil o escritorio con `useMediaQuery(DESKTOP_QUERY)`.
- **Cabecera móvil** (`H38-Pendientes-movil`): `padding: 12px 16px 4px 4px`; fila con `Link` a `/` de 44×44, radio 12,
  icono `back` de 22 px y `aria-label="Volver"`, y `h1` «Pendientes» (Bricolage 24 px, 800, `letter-spacing:
  -0.02em`); debajo, con `padding-left: 48px`, el subtítulo (14 px, `--color-ink-soft`, `aria-live="polite"`).
  Después, en `main` (`padding: 12px 16px 120px`, `gap: 10px`), el botón «Completarlas todas» (alto 52, radio 14,
  fondo `--color-ink`, 16 px 700, a todo el ancho) y la lista.
- **Cabecera escritorio** (`H38-Pendientes-escritorio`): `Link` «Registros» con `back` de 18 px (14 px 600,
  `--color-ink-muted`, alto 32); bajo él (`margin-top: -8px`), a la izquierda `h1` «Pendientes» (32 px) y el subtítulo
  (15 px), a la derecha «Completarlas todas» (alto 44, `padding: 0 20px`, radio 12), con `align-items: flex-end` y
  `flex-wrap`.
- **`PendingEntryCard`** (móvil, `li`): fondo blanco, radio 12, `box-shadow: 0 0 0 1px --color-line`, `padding: 14px`,
  `gap: 8px`. Cabecera: `EntryKindBadge` y `formatEntryDateTime` (13 px, `--color-ink-soft`). Lo que dijo (Literata
  16/24; error: `del` en `--color-error`; mejora: `--color-ink-soft` sin tachar, por `entryKind`). La forma correcta
  en Literata 16/24, **sin resaltado** (la mesa pinta `{{e.correcta}}` sin marca, a diferencia de `H52-*`). Pie:
  `Badge tone="pending"` con `missingShort` y el botón «Completar» (alto 44, `padding: 0 16px`, radio 12, blanco con
  anillo 1.5 px `--color-line-strong`, 15 px 700). La tarjeta no navega ni tiene menú.
- **`PendingEntryTable`** (escritorio): caja blanca radio 12 con desplazamiento horizontal propio, `min-width: 760px`,
  15 px; cabeceras 12 px en mayúsculas, `letter-spacing: 0.04em`, 600, `--color-ink-soft`, `padding: 12px 16px`; la
  sexta, «Acciones» solo para lectores. Celdas `padding: 12px 16px`, filas separadas por `inset 0 1px 0 --color-line`.
  Fecha (`formatEntryDateTime`, `--color-ink-soft`, sin cortes); Tipo (`EntryKindBadge`); Lo que dije (Literata, color
  y tachado del tipo); Cómo se dice (Literata, sin resaltado); Le falta (`Badge tone="pending"` con `missingColumn`,
  `white-space: nowrap`); Acciones (`padding: 8px 16px`, a la derecha, «Completar» de alto 40, `padding: 0 14px`, radio
  10, 14 px 700, mismo anillo).
- **Estados**:

  | Estado | Móvil | Escritorio |
  |---|---|---|
  | Cargando (no dibujado) | cabecera sin subtítulo, `status` oculto «Cargando tus pendientes…» y 3 tarjetas esqueleto con la forma de `PendingEntryCard` (56×22 y 110×14; líneas 90 % y 75 % de 16 px; 120×22 y 104×44), sin «Completarlas todas» | tabla con cabeceras y 3 filas esqueleto con la misma lógica |
  | Lista | `H38-Pendientes-movil` `estado="lista"` | `H38-Pendientes-escritorio` `estado="lista"` |
  | Vacío | `H38-Vacia-movil`: tarjeta `margin-top: 24px; padding: 32px 24px; gap: 12px`, círculo `--color-marker` de 64 px con `check` de 30 px (trazo 2.5), `h2` «Todo <mark>al día</mark>» (Bricolage 22 px 800; marca `--color-marker`, `padding: 0 4px`, radio 4), texto 15/22 `--color-ink-soft` y `Link` «Volver a Registros» (alto 44, `padding: 0 18px`, radio 12, oscuro, 600) | `H38-Vacia-escritorio`: la misma tarjeta con `padding: 48px 24px` y sin botón |
  | Error | `H38-Error-movil`: `LoadFailure variant="block"` (#17) con «No se han podido cargar tus pendientes.» y «Reintentar» (`retry`) | el mismo bloque (no dibujado en escritorio) |

  Sin subtítulo ni «Completarlas todas» en vacío, error y carga, como las mesas.
- El vacío es `AllCaughtUp` en entries, no `EmptyState`: su título es texto plano de 20 px y aquí es 22 px con marca.

### 7. Flujo «Completar pendientes» compartido

- Se mueven a `features/entries` `CompletePendingSheet`, `PendingEntryStep` (con su CSS) y `pendingQueue`, y
  `class-sessions` los importa desde `@/features/entries`. `FailureNotice` se queda en `class-sessions`; el paso usa
  `Alert` con el mismo icono y textos.
- `CompletePendingSheet({ entries, onSaved, onClose, closeLabel, stamp?, variant? })`:
  - Resumen de clase (#20): `closeLabel="Cerrar y volver al resumen"`, `onSaved={useRecordEditedEntry(id)}`, sin
    `stamp` ni `variant`. Su comportamiento y sus tests no cambian.
  - «Pendientes»: `closeLabel="Cerrar"` (`H19-Completar-movil`), `onSaved={recordCompleted}` (§8),
    `stamp={renderStamp}` y `variant="pending"`, que solo cambia el ancho del diálogo de escritorio a 560 px
    (`H38-Completar-escritorio`; el `Sheet` de 640 px queda para #20).
- `EntryPhrases` gana `stamp?: ReactNode`: si llega, sustituye a «Pendiente» + hora en la cabecera (la mesa
  `H19-Completar-movil` con `origen="pendientes"` no pinta «Pendiente», solo el sello de clase).
- La cola se fija al abrir (como en #20): las invalidaciones durante el flujo no la mueven. «Completarlas todas» pasa
  las entradas de `usePendingEntries` (ya de la más antigua a la más reciente; `pendingQueue` mantiene ese orden);
  «Completar» pasa `[entry]`.
- Al cerrar o terminar, la página vuelve a pintar lo que haya: si no queda ninguna, «Todo al día» (`H38-Vacia-*`).
- **Sello de clase** (`PendingEntryStamp`, exportado por `class-sessions` e inyectado por el router, porque `entries`
  no importa otras features): con `useClassSessionLabel(entry.classSessionId)`:
  - clase con título → «Clase con Sarah · mar 13 oct · 18:35» (`title · formatEntryDateTime(occurredAt)`);
  - clase sin título → «Clase del jue 8 oct · 20:02» (`defaultTitle(startedAt) · formatEntryTime(occurredAt)`);
  - sin clase, cargando o con error → `formatEntryDateTime(occurredAt)`, como la lista.
  Pide como mucho el resumen de la clase de la entrada actual (en caché si ya se abrió).
- En escritorio el sello también se muestra, aunque `H38-Completar-escritorio` pinta solo «jue 8 oct · 20:02»: la
  propuesta funcional acordada dice que cada entrada del flujo indica de qué clase es, sin distinguir dispositivo.

### 8. Al completar (`hooks/useRecordCompletedEntry.ts`)

- `recordCompleted(saved)`: si `saved.pending` es `false`, quita la entrada de las páginas de la lista de pendientes
  (`setQueryData` y `totalElements - 1`), resta uno a `pendingCountKey` (mínimo 0) y muestra
  `toast.show({ message: 'Entrada completada', tone: 'success', icon: 'check' })`. La invalidación que ya hace
  `useEntryEditor` reconcilia después con el servidor. Si sigue pendiente, nada: `PendingEntryStep` señala lo que falta.
- `ToastOptions.icon?: IconName`: icono de 18 px delante del texto (la mesa dibuja la marca). Los avisos existentes no
  cambian. El texto va sin punto, como la mesa; «Editar entrada» (#12) mantiene su «Entrada completada.».

### 9. PRs

Dos PRs apiladas sobre la rama de reinalx/spa-lessoner#17: (1) contrato, mocks, datos, textos, `ToastOptions.icon` y el
flujo movido a `entries` con `stamp`/`variant` (los tests de #20 siguen en verde); (2) navegación, banda, ruta,
página, estados y el sello de clase. Solo la segunda lleva `Closes #13`.

## Risks / Trade-offs

- [Se apoya en #17 y #40, aún sin aprobar] → se apila sobre la rama de #17 y se trabaja con MSW hasta que la rama de
  #40 tenga el contrato. Si #17 cambia el hueco `banner`, `LoadFailure` o `EntryListCriteria`, se rebasa.
- [Estado de carga no dibujado en `H38-*`] → esqueletos con la forma exacta de la tarjeta y la fila dibujadas y el
  patrón de carga de #17; sin textos visibles nuevos. A confirmar al aprobar.
- [Diálogo de escritorio con sello de clase y forma correcta sin resaltar] → lo primero sigue la propuesta funcional,
  lo segundo la mesa; se revisan en la tarea de comparación con las mesas.
- [Mover el flujo de #20] → la PR 1 no cambia su comportamiento; sus tests (`ClassSummary`, `CompletePendingSheet`,
  `PendingEntryStep`) se mueven con él y deben pasar sin tocar sus aserciones.
- [Muchas pendientes] → varias peticiones de 50 antes de pintar; caso raro.
- [Recuento y lista consultados por separado] → se reconcilian con la invalidación de `['entries']`; la actualización
  optimista evita que el contador vaya por detrás de la lista.
