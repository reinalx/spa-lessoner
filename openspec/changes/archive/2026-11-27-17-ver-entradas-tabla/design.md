## Context

- La ruta índice `/` («Registros») pinta `PlaceholderPage`. `AppLayout` ya pone el título del `handle`, «Más
  opciones», la navegación (`NavLink` con `end` para `/`) y el botón flotante (`EntryAction` → `AddEntryButton`, con
  `useNewEntryShortcut` para la tecla N).
- `features/entries` ya tiene: `Entry` (tipos generados), `entryKind` (todo «error» hasta reinalx/spa-lessoner#10),
  `EntryKindBadge`, `CorrectedPhrase` + `markCorrection` (resaltado del cambio), `formatEntryTime`, `EditEntrySheet` y
  `entriesQueryKeys.all = ['entries']`. `EntryCard`, `EntryTable` y `EntryPhrases` son los de la clase en curso (#6):
  llevan lápiz y fila «Completar» en lugar del ⋮, columna «Hora» y «Pendiente» en «Etiquetas»; no coinciden con `H52-*`
  y no se tocan.
- `features/class-sessions` resuelve un listado paginado igual (#8): `useInfiniteQuery` + `nextPageNumber`,
  `flattenPages` sin `id` repetidos, `ClassSessionList` con centinela `useOnVisible` (`rootMargin: '200px'`) y
  `DESKTOP_QUERY` (`min-width: 900px`) para cambiar de tarjetas a tabla.
- `shared/ui`: `Menu`/`MenuItem`, `Badge` (`error`, `improvement`, `pending`), `Skeleton`, `EmptyState` (círculo
  amarillo de 64 px, título 20 px, descripción 15/22), `TagList`/`TagChip` (tags), `Icon` (`search`, `edit`, `more`),
  `motion`, `useMediaQuery`, `useOnVisible`. No hay tooltip ni texto cortado por líneas.
- `shortDate` da «vie 3 oct» (en minúscula, sin año).
- Contrato de reinalx/mic-lessoner#54 (`54-ver-entradas-tabla`, design §1):

  | Operación | Parámetros | Respuesta |
  |---|---|---|
  | `GET /api/entries` (`listEntries`) | `page` (≥ 0, `0`), `size` (1..50, `20`) | `200` `EntryPage { items: Entry[], page, size, totalElements, totalPages }` · `400` `VALIDATION_ERROR` · `401` |

- Diseño: mesas `H52-*` de la página «#52 Ver mis entradas» del canvas «Lessoner · Sistema visual»; se citan por su
  nombre y su estado (`estado` de las mesas principales).

## Goals / Non-Goals

**Goals:**
- Trasladar las mesas `H52-*` sin añadir ni quitar nada: textos, orden, colores, cortes de línea, esqueletos y estados.
- Dejar listos los puntos donde enganchan #38, #41, #55, #58 y #61 sin que tengan que rehacer el listado.

**Non-Goals:**
- Cambiar `EntryCard`, `EntryTable` o `EntryPhrases` de la clase en curso.
- Todo lo que el proposal deja fuera de alcance.

## Decisions

### 1. Datos: `listEntries`, `useEntryList` y criterios

- `api/entriesApi.ts`: `listEntries(criteria, { page, size })` con `apiClient.GET('/entries', { params: { query } })`
  y el tipo `EntryPage`. Los criterios se aplanan a parámetros de consulta (`entryListQuery(criteria)`, hoy `{}`).
- `model/entryList.ts`:
  - `export type EntryListCriteria = Record<never, never>`: #55 y #58 le añaden sus campos opcionales (tipo,
    etiquetas, fechas, clase, pendientes, texto).
  - `ENTRY_PAGE_SIZE = 20`, `entryListKey(criteria) = [...entriesQueryKeys.all, 'list', { criteria, size }]`.
  - `nextEntryPage(last)`: `last.page + 1 < last.totalPages ? last.page + 1 : undefined` (como `nextPageNumber` de #8).
  - `flattenEntryPages(pages)`: une `items` y descarta `id` repetidos.
- `hooks/useEntryList.ts`: `useInfiniteQuery` con esa clave, `initialPageParam: 0`, `staleTime: 30_000`. Al colgar de
  `['entries']`, las invalidaciones que ya hacen el alta y la edición (`invalidateDependentQueries(..., 'entries')`)
  lo vuelven a pedir entero, desde la primera tanda, sin perder las ya cargadas.
- Alternativa descartada: guardar los criterios en el hook. Pasarlos como argumento permite a #55 leerlos de la URL
  («al volver a la tabla se mantienen los filtros») sin tocar el hook.

### 2. Días y fechas (`model/entryDates.ts`)

Con la zona del dispositivo y un `now` de referencia (inyectable en los tests):
- `dayKey(occurredAt)`: `AAAA-MM-DD` local.
- `dayLabel(occurredAt, now)`: «Hoy», «Ayer» o `capitalize(shortDate(fecha))` → «Vie 3 oct». Las cabeceras de móvil la
  ponen en mayúsculas con CSS (`text-transform: uppercase`), como el diseño; el `aria-label` de la sección lleva el
  texto sin transformar.
- `tableDate(occurredAt, now)`: «Hoy 18:43», «Ayer 19:05» o «Vie 3 oct» (sin hora, como `H52-Tabla-escritorio`).
- `groupByDay(entries, now)`: grupos consecutivos por `dayKey`, en el orden recibido.
- Sin año en fechas antiguas: es el formato `shortDate` que ya usa toda la app (`H52-*` no dibuja otro).

### 3. Componentes (`features/entries/components`)

Nombres nuevos para no chocar con los de la clase en curso:

- **`EntryLogCard`** (mesa `H52-Registros-movil`, estado `lista`): `article` blanco, radio 12, sombra de línea,
  `padding: 14px 8px 14px 14px`, `gap: 8px`.
  - Cabecera: `EntryKindBadge` a la izquierda; a la derecha, en línea y separados 8 px: `Badge tone="pending"`
    «Pendiente» (si `entry.pending`), la hora (`formatEntryTime`, 13 px, `--color-ink-soft`) y `EntryOptions` (⋮ de
    40×40, margen izquierdo -6 px).
  - Cuerpo, un `Link` a `entryDetailPath(id)` con `aria-label="Ver el detalle: <correctedText>"`, en columna con
    `gap: 8px`: lo dicho (Literata 16/24; error: `<del>` en `--color-error`; mejora: sin tachar en `--color-ink-soft`);
    `CorrectedPhrase` (Literata 16/24, marca `--color-marker` con `padding: 0 3px` y radio 3); explicación (14/20,
    `--color-ink-soft`, `-webkit-line-clamp: 2`) solo si hay; `TagList` solo si hay etiquetas.
  - Toque en el resto de la tarjeta (la cabecera fuera del ⋮): mismo destino que el enlace (§5).
- **`EntryLogTable`** (mesa `H52-Tabla-escritorio`, estado `lista`): caja con desplazamiento horizontal propio,
  `min-width: 820px`, `font-size: 15px`; cabeceras 12 px en mayúsculas, `letter-spacing: 0.04em`, `--color-ink-soft`;
  la de acciones, «Acciones» solo para lectores; celdas `padding: 14px 16px`, `vertical-align: top`, separadas por una
  línea superior.
  - Fecha: `tableDate` en `--color-ink-soft`, sin cortes de línea, y debajo (`gap: 6px`) «Pendiente».
  - Tipo: `EntryKindBadge`.
  - Lo que dije: Literata, `line-height: 22px`, color y tachado del tipo, `ClampedText lines={3}`.
  - Cómo se dice: `Link` a `entryDetailPath(id)` con el mismo `aria-label` que la tarjeta, envolviendo
    `ClampedText lines={3}` de `CorrectedPhrase` (Literata, 22 px); debajo, a 4 px, la explicación (13/19,
    `--color-ink-soft`) en `ClampedText lines={3}`, fuera del enlace (§6).
  - Etiquetas: `TagList` con chips sin partir (`white-space: nowrap`).
  - Acciones: `EntryOptions`; la fila con el menú abierto lleva fondo `#F9FAFB` (token nuevo `--color-row-active` si no
    existe uno equivalente).
- **`EntryOptions`**: `Menu` con `label="Opciones de la entrada"` e icono `more` (trazo 3, 20 px) y el `MenuItem`
  «Editar entrada» (icono `edit` en móvil, sin icono en escritorio, como `H52-Registros-movil` y `H52-Tabla-escritorio`)
  que abre `EditEntrySheet` en un portal, como `EditEntryButton`. Acepta `children` para más elementos: #41 añade ahí
  «Eliminar entrada» (rojo, con `Supr` en escritorio).
- **`EntryLogSkeletons`**: tarjeta esqueleto (`H52-Registros-movil` estado `cargando`: rectángulos 56×22 radio 6 y
  80×14; líneas 90 % y 75 % de 16 px; chips 88×22 y 64×22 redondos) y fila esqueleto (estado `cargando` de
  `H52-Tabla-escritorio`: 72×14; 52×22; 90 %×16; 85 %×16 + 60 %×12; 88×22 redondo), con `Skeleton` y su pulso.
- **`EntryList`**: elige tarjetas o tabla con `useMediaQuery(DESKTOP_QUERY)`; en móvil, una `section` por día con
  `aria-label` del día y cabecera `h2` (12 px, 600, mayúsculas, `letter-spacing: 0.04em`, `--color-ink-soft`,
  `padding: 4px 4px 0`) y sus tarjetas a 12 px. Al final: carga de la tanda siguiente, fallo de tanda o centinela
  `useOnVisible`, como `ClassSessionList`.
- **`EntriesPage`** (`pages/`): estados de §4 y hueco `banner` encima de la lista para la banda de pendientes de #38.

### 4. Estados

| Estado | Móvil | Escritorio |
|---|---|---|
| Cargando (sin datos) | `H52-Cargando-movil`: `status` oculto «Cargando tus entradas…», cabecera de día esqueleto (48×14) y 3 tarjetas esqueleto | `H52-Tabla-escritorio` `cargando`: tabla con cabeceras y 5 filas esqueleto, y el mismo `status` oculto |
| Cargando más | 1 tarjeta esqueleto y «Cargando más entradas…» (13 px, centrado, `--color-ink-soft`, `role="status"`) | 1 fila esqueleto dentro de la tabla y «Cargando más entradas…» debajo |
| Vacío | `H52-Vacia-movil`: `EmptyState` (icono `edit`), «Aún no hay entradas», descripción y «Añadir entrada» | `H52-Vacia-escritorio`: la misma tarjeta con `max-width: 520px` centrada y 48 px arriba |
| Error | `H52-Error-movil`: bloque `role="alert"` fondo `--color-error-bg`, texto `--color-error-ink`, línea `--color-error-line`, radio 14, «No se han podido cargar tus entradas.» (15/22, 600) y botón oscuro «Reintentar» | igual, `max-width: 520px` |
| Error en la tanda siguiente | `H52-ErrorMas-movil`: lo cargado y al final una franja `role="alert"` (mismos colores, radio 12, alto mínimo 52) con «No se han podido cargar más entradas.» y «Reintentar» subrayado | igual, bajo la tabla |

- El vacío se decide con `pages[0].totalElements === 0`. #55 distinguirá «sin resultados con filtros» de este vacío.
- El bloque y la franja de error son `LoadFailure` en `shared/ui` (variantes `block` y `inline`): el bloque es el de
  #38, que podrá reutilizarlo. No se usa `Alert` porque lleva icono y el diseño no.
- «Reintentar» del bloque llama a `refetch`; el de la franja, a `fetchNextPage`.

### 5. Detalle en `/entradas/:id`

- `paths.ts` de entries: `ENTRY_DETAIL_PATH = '/entradas/:id'` y `entryDetailPath(id)`, exportados en `index.ts`.
- `router.tsx`: la ruta índice pasa a ser `{ path: '', handle: { title: 'Registros', headerAction }, element:
  <EntriesPage .../>, children: [{ path: 'entradas/:id', element: <Outlet/> vacío }] }`; `EntriesPage` pinta un
  `<Outlet />` tras la lista. #61 sustituye el hijo por el modal. Así el listado no se desmonta al abrir el detalle
  (mismas tandas y desplazamiento) y «atrás» lo cierra.
- `navigation.ts`/`AppLayout`: «Registros» activa en `/` y en `/entradas/*` (hoy `end` la apagaría).
- Clic en la fila o en la tarjeta: `onClick` en `tr`/`article` que navega salvo si el evento viene de `EntryOptions`
  (botón o menú), de un enlace (ya navega) o hay texto seleccionado. El `Link` es el elemento accesible; el `onClick`
  solo amplía la superficie, sin `role` ni `tabIndex` extra.
- Mientras #61 no esté, la URL cambia y no se ve modal: se documenta en la PR y se recomienda apilar
  reinalx/spa-lessoner#20 encima.

### 6. `ClampedText` y tooltip (`shared/ui`)

- `ClampedText({ lines, tooltip, children })`: `display: -webkit-box; -webkit-line-clamp: lines; overflow: hidden`.
  Mide si está cortado (`scrollHeight > clientHeight + 1`) al montar y con un `ResizeObserver`.
- Si está cortado: `tabIndex={0}` (salvo dentro de un enlace, que ya es enfocable y abre el tooltip al enfocarse) y
  tooltip en `mouseenter`/`focus`, oculto en `mouseleave`/`blur`/Escape. Si cabe, nada.
- Tooltip (`H52-Tooltip-escritorio`): posición absoluta bajo el texto (`left: 8px; top: calc(100% - 10px)` respecto a
  la celda), `width: 340px` (`max-width: calc(100vw - 32px)`), `padding: 10px 12px`, radio 10, fondo `--color-ink`,
  texto blanco 13/19, sombra `0 8px 24px rgba(22,24,29,.24)`, `z-index` por encima de la fila siguiente. Animación
  `ls-tip`: de `opacity: 0; translateY(-4px)` a reposo, `180ms ease-out 150ms both`; con
  `prefers-reduced-motion: reduce`, sin animación.
- El texto completo ya está en el DOM aunque se vea cortado, así que el tooltip lleva `aria-hidden="true"`: evita que
  el lector lo lea dos veces. Su `role="tooltip"` del diseño se omite por ese motivo.
- La explicación va fuera del enlace «Cómo se dice» para que su `tabIndex` no quede anidado en un elemento interactivo;
  el clic en ella abre el detalle por el `onClick` de la fila (§5), así que el comportamiento es el mismo.

### 7. Encabezado y añadir

- `RouteHandle.headerAction?: ReactNode`, que `AppLayout` pinta en la barra superior móvil delante de «Más opciones».
  «Registros» pasa `<EntrySearchButton />` (entries): botón de 44×44, radio 12, `aria-label="Buscar"`, icono `search`
  de 22 px, oculto desde 900 px como en `H52-Tabla-escritorio`. No hace nada hasta #58.
- «Añadir entrada» del vacío: `EntriesPage` recibe `emptyAction` desde el router: `<EntryAction variant="inline" />`,
  que monta `AddEntryButton variant="inline"` (botón oscuro, alto 44, radio 12, `padding: 0 18px`) con el mismo
  `renderClassField` y `onSaved` del flotante y **sin** registrar la tecla N (`shortcut={false}`), para no abrir dos
  hojas. El tipo error/mejora llegará con #10 en `NewEntrySheet`, para los dos botones.
- «Editar entrada» necesita `renderClassField` de class-sessions: `EntriesPage` lo recibe del router, como
  `ClassSessionPage`, y lo pasa a `EntryOptions`.

### 8. PRs

Dos PRs apiladas: (1) contrato, mocks, modelo, `useEntryList` y `ClampedText`; (2) componentes, página, rutas y
encabezado. Solo la segunda lleva `Closes #17`.

## Risks / Trade-offs

- [La ruta `/entradas/<id>` no muestra nada hasta #61] → se apila #20 encima; la URL ya es la definitiva.
- [El ⋮ solo tiene «Editar entrada» hasta #41] → `EntryOptions` admite más elementos y #14 añade «Eliminar entrada»
  y `Supr`; el diseño completo se ve al terminar #41.
- [La banda de pendientes, el contador de la pestaña y el chip «N pendientes» no se ven hasta #38] → hueco `banner`
  en `EntriesPage`; el contador de la navegación lo añade #13 en `AppLayout`.
- [La lupa no hace nada hasta #58] → queda colocada como pide el diseño; #19 le da acción.
- [Medir el corte depende de las fuentes] → se vuelve a medir con `ResizeObserver` cuando cambian las medidas, también
  al cargar Literata.
- [Fechas de años anteriores sin año («Vie 3 oct»)] → mismo formato que el resto de la app; si se quiere el año,
  cambia `shortDate` para todas las pantallas.
- [Desplazamiento de `offset` al registrar o editar mientras se pagina] → la invalidación vuelve a pedir todas las
  tandas desde la primera y `flattenEntryPages` quita repetidos.
