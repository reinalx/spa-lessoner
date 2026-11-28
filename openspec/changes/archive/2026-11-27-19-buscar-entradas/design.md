## Context

- Este change va encima de changes aún sin implementar:
  - `17-ver-entradas-tabla` (#17): `EntriesPage`, `useEntryList(criteria)` (`useInfiniteQuery`, clave
    `entryListKey(criteria)`), `listEntries(criteria, { page, size })` con `entryListQuery`, `EntryListCriteria`,
    `flattenEntryPages`, `EntryLogCard`, `EntryLogTable`, `ClampedText`, `LoadFailure`, el hueco `banner`,
    `RouteHandle.headerAction` (pintado en la barra superior delante de «Más opciones») con `EntrySearchButton` (lupa
    de 44×44, oculta desde 900 px, sin acción «hasta #58»).
  - `13-pendientes-completar` (#13): `PendingBanner` en el hueco `banner`.
  - `18-filtrar-entradas` (#18): `entryFiltersStore` (almacén de módulo con `useSyncExternalStore`, `useEntryFilters`
    con `apply`, `remove` y `clear`), `activeFilters`, `entryCountLabel` («1 entrada» / «N entradas»),
    `EntryFiltersButton` (añadido a `headerAction`), `ActiveFilters` (chips y «N entradas · Quitar filtros» en móvil),
    `EntryFilterBar` (escritorio; contador y «Quitar filtros» solo con filtros activos), `EmptyState` con
    `tone="neutral"` y `NoMatchingEntries`. Pasa la lista visible al `Outlet` del detalle (#20).
  - `20-ver-detalle-entrada` (#20): ‹ › recorren la lista que le pasa `EntriesPage`.
- En `main`: `CorrectedPhrase` + `markCorrection` (`before`/`marked`/`after`), `TagList`/`TagChip` (sobre `Chip`, cuyo
  `label` es `string`), `Icon` (`search`, `back`, `close`), `useNewEntryShortcut` con `isNewEntryShortcut` (no actúa
  escribiendo en un campo ni con `dialog[open]` o `[role="menu"]`), tokens (`--color-ink-soft` = `#5B616E`,
  `--color-focus` = `#1D4ED8`, `--color-line-strong` = `#C9CDD5`, `--color-paper` = `#F4F5F7`).
- `AppLayout` pinta una `header.topbar` con el título y «Más opciones» (oculto desde 900 px); en escritorio el topbar
  ocupa la fila del título, con `justify-content: space-between`.
- Diseño: mesas `H58-Buscando-movil` (`H52-Registros-movil` con `filtros="sinActivos"` y `busqueda="coincidencias"`),
  `H58-SinCoincidencias-movil` (`filtros="activos"`, `busqueda="sinCoincidencias"`), `H58-Buscando-escritorio` y
  `H58-SinCoincidencias-escritorio` (`H52-Tabla-escritorio` con `filtros="activos"`), y el buscador en reposo del
  layout base `Escritorio`.
- Contrato: `GET /api/entries?q=` y `EntryPage.highlights: EntryHighlight[]` (`entryId`, `originalText`,
  `correctedText`, `explanation`: `TextRange[]`; `tags`: `{ tagId, ranges }[]`), tramos `{ start, end }` en unidades
  UTF-16 (las de JavaScript) sobre el texto tal cual, `end` excluido. Solo llegan con `q`. `400 VALIDATION_ERROR` si `q`
  tiene menos de 2 o más de 100 caracteres útiles (reinalx/mic-lessoner#60).

## Goals / Non-Goals

**Goals:**
- Trasladar al pie de la letra las mesas `H58-*` y el buscador del layout base, sin estados que no estén dibujados o
  acordados.
- Pintar el subrayado solo con los tramos del servidor: la SPA no conoce la regla de tolerancia.
- Sumar el texto a los criterios de #18 sin tocar sus filtros ni su contador.

**Non-Goals:**
- Todo lo que el proposal deja fuera de alcance.

## Decisions

### 1. Estado de la búsqueda (`model/entrySearchStore.ts`)

- Almacén de módulo con `useSyncExternalStore`, como `entryFiltersStore` de #18 y por el mismo motivo (se recuerda
  mientras la app está abierta y se pierde al recargar; ni URL ni `sessionStorage`). Separado del de filtros: el texto
  no es un filtro con chip y no cuenta en «Filtros, N activos» ni en `activeFilters`.
- `useEntrySearch()` → `{ text, open, setText, openSearch, closeSearch }`. `text` es lo escrito tal cual (para
  devolverlo al campo); `open` es la barra móvil abierta. `closeSearch` vacía `text` y cierra.
- `model/entrySearch.ts`: `searchQuery(text)`: quita espacios de los extremos y une los seguidos; `undefined` si queda
  con menos de 2 caracteres. `SEARCH_DEBOUNCE_MS = 300`, `SEARCH_MAX_LENGTH = 100` (el `maxLength` del campo: así la
  SPA nunca manda un `q` que el servidor rechace).
- `EntriesPage`: `const q = searchQuery(useDebouncedValue(text, SEARCH_DEBOUNCE_MS))`; `useDebouncedValue` (nuevo en
  `shared/hooks` o junto a `useMediaQuery` en `shared/ui`) arranca con el valor actual, así que al volver a «Registros»
  con una búsqueda guardada no hay espera.

### 2. Criterios, petición y caché

- `npm run api:sync` contra la rama de reinalx/mic-lessoner#60. `EntryListCriteria` gana `q?: string` y
  `entryListQuery` lo aplana como el resto (sin clave si no hay búsqueda: la petición sin búsqueda es idéntica a la de
  #17/#18).
- `useEntryList`: `placeholderData` que devuelve los datos anteriores solo cuando la clave nueva se diferencia de la
  anterior únicamente en `q`. Así, mientras se escribe se siguen viendo los resultados anteriores (no hay estado
  «buscando» dibujado) y el contador conserva el último número; un cambio de filtros sigue mostrando los esqueletos de
  #52, como fijó #18.
- `model/entryHighlights.ts`: `highlightsByEntry(pages)` → `Map<entryId, EntryHighlight>` uniendo `highlights` de todas
  las páginas (la misma deduplicación que `flattenEntryPages`). Sin `highlights` (sin búsqueda), mapa vacío.
- El recuento «Ver N entradas» del panel de #18 (`useEntryCount(criteria)`) recibe los criterios con `q`: el número que
  ofrece el panel es el de búsqueda y filtros juntos.

### 3. Encabezado móvil sustituible (`app/layout`)

- `RouteHandle` gana `renderHeader?: (header: ReactNode) => ReactNode`. `AppLayout` pinta
  `handle.renderHeader?.(header) ?? header`, donde `header` es la `header.topbar` de siempre. La ruta «Registros» pasa
  `(header) => <EntriesHeader fallback={header} filtersAction={<EntryFiltersButton />} />`.
- `EntriesHeader` (entries): por debajo de 900 px y con `open`, pinta `EntrySearchBar`; si no, `fallback`.
- Alternativa descartada: superponer la barra sobre el encabezado con posición absoluta. Dejaría «Registros» y «Más
  opciones» en el árbol accesible y en el orden de tabulación.

### 4. Barra de búsqueda móvil (`EntrySearchBar`, mesa `H58-Buscando-movil`)

- `div role="search"`, `display: flex; align-items: center; gap: 4px; padding: 12px 8px 8px 4px`.
- «Salir de la búsqueda»: botón de 44×44, radio 12, fondo transparente, icono `back` de 22 px (trazo 2), color
  `--color-ink`. Llama a `closeSearch` y devuelve el foco a `EntrySearchButton` (por `ref` del almacén o un
  `data-` reconocible), que vuelve a estar en el encabezado.
- Campo (`SearchField variant="mobile"`, §5): `flex: 1; min-width: 0`.
- `filtersAction`: el `EntryFiltersButton` de #18, tal cual (44×44, con su distintivo).
- `EntrySearchButton` (de #17) pasa a llamar a `openSearch`; al montarse la barra, el campo recibe el foco (`autoFocus`
  solo en ese momento, no al volver a la pantalla con la búsqueda guardada).

### 5. Campo de búsqueda (`SearchField`, entries)

Comparten estructura las dos variantes: contenedor `display: flex; align-items: center; gap: 8px`, radio 12, fondo
`--color-surface`; lupa `search` de 18 px, trazo 2, color `--color-ink-soft`, `aria-hidden`; `label` visualmente
oculta «Buscar en mis entradas»; `input type="search"`, `placeholder="Buscar en frases y explicaciones"`,
`autocomplete="off"`, `maxLength={100}`, `flex: 1; min-width: 0; border: 0; outline: 0; font: inherit;
background: transparent; color: --color-ink`; ✕ `aria-label="Borrar la búsqueda"`, icono `close` (trazo 2,5), color
`--color-ink-soft`, solo con texto, que vacía el texto y devuelve el foco al campo.

- **Enfocado** (`:focus-within`, como lo dibujan las mesas `H58-*`): `box-shadow: inset 0 0 0 2px var(--color-focus);
  outline: 3px solid rgb(29 78 216 / 0.25)`.
- **En reposo** (layout base `Escritorio`): `box-shadow: inset 0 0 0 1.5px var(--color-line-strong)`, sin `outline`.
- **Móvil**: `min-height: 48px; padding: 0 4px 0 12px`; texto 16 px; ✕ de 40×40, radio 10, icono 18 px.
- **Escritorio** (`H58-Buscando-escritorio`): `flex: 0 1 360px; min-height: 44px; padding: 0 6px 0 12px`; texto 15 px;
  ✕ de 32×32, radio 8, icono 16 px; detrás, `kbd` «/» (`padding: 2px 6px`, radio 6, fondo `--color-paper`, color
  `--color-ink-soft`, 12 px, `font-family: inherit`), siempre visible, como pista del atajo.
- Ocultar el ✕ nativo de `type="search"` (`::-webkit-search-cancel-button { appearance: none }`) para no tener dos.

### 6. Escritorio: buscador junto al título y atajo `/`

- `headerAction` de «Registros» gana `<EntrySearchField />` (variante escritorio), visible solo desde 900 px; los
  botones móviles siguen ocultos desde 900 px. El topbar ya reparte título a la izquierda y acciones a la derecha.
- `model/searchShortcut.ts`: `isSearchShortcut(event)` con las mismas guardas que `isNewEntryShortcut` (sin
  modificadores, sin repetición ni composición, no escribiendo en un campo, sin `dialog[open]` ni `[role="menu"]`) y
  además sin un `[role="dialog"]` de los desplegables de filtros de #18 abierto. `useSearchShortcut(inputRef)`:
  `preventDefault` y `focus()`. Solo lo registra el campo de escritorio, así que no actúa en móvil.

### 7. Subrayado

- `shared/ui/HighlightedText({ text, ranges })`: parte `text` por los tramos (ordenados, sin solaparse; los que se
  salen del texto se recortan o descartan) y envuelve cada uno en `<mark className={styles.match}>`:
  `background: transparent; color: inherit; text-decoration: underline; text-decoration-color: var(--color-ink-soft);
  text-decoration-thickness: 2px; text-underline-offset: 3px`. Sin tramos, devuelve el texto tal cual.
- `CorrectedPhrase` gana `ranges?: TextRange[]`: pinta `before`, `marked` (en el marcador amarillo de siempre) y `after`
  con `HighlightedText`, desplazando los tramos a cada trozo y partiéndolos en sus bordes; un tramo que cruza el borde
  del marcador se subraya a ambos lados y el marcador no cambia (mesa: «The guys are <u>expected</u> to come» dentro
  del amarillo).
- Frase original: `HighlightedText` dentro del `<del>` (error) o del texto gris (mejora); el subrayado convive con el
  tachado.
- Explicación: `HighlightedText` dentro de `ClampedText` (el corte a 2 o 3 líneas y el tooltip de #17 no cambian; el
  tooltip muestra el texto completo sin subrayar).
- Etiquetas: `Chip` acepta `label: ReactNode`; `TagChip` gana `ranges?` y pinta `HighlightedText`; `TagList` gana
  `highlights?: ReadonlyMap<tagId, TextRange[]>`.
- `EntryLogCard` y `EntryLogTable` reciben `highlight?: EntryHighlight` y lo reparten. El `aria-label` del enlace
  («Ver el detalle: …») no cambia.

### 8. Página y estados (`EntriesPage`)

«Hay búsqueda» = `q` definido. Con búsqueda:
- **Resultados** (`H58-Buscando-*`): la lista de #17/#18 con los subrayados. En móvil, sin filtros activos, encima de
  la lista `p role="status"` con `entryCountLabel(totalElements)` (`margin: 0; padding: 0 4px`, 14 px,
  `--color-ink-soft`); con filtros activos lo dice `ActiveFilters` (#18). En escritorio, el contador de `EntryFilterBar`
  (#18), que solo se ve con filtros activos, como en la mesa base. El hueco `banner` no se pinta.
- **Sin coincidencias** (`H58-SinCoincidencias-*`), con `totalElements === 0`: `NoSearchMatches` = `EmptyState`
  `tone="neutral"` (de #18), icono `search`, título «Nada coincide con «{q}»», descripción «Revisa lo que has escrito o
  prueba con otra palabra.» y, solo con filtros activos, botón oscuro «Quitar filtros» (alto 44, `padding: 0 18px`,
  600) que llama a `clear()` de #18. Móvil: `margin-top: 16px; padding: 32px 24px`; escritorio: `max-width: 520px`
  centrado, `margin: 32px auto 0; padding: 40px 32px`. Tiene prioridad sobre «Ninguna entrada con estos filtros» y
  sobre «Aún no hay entradas».
- **Cargando** sin datos previos (al entrar con una búsqueda guardada): los esqueletos de #52.
- **Error**: `LoadFailure` de #52; «Reintentar» llama a `refetch` con la misma clave. El texto vive en el almacén, así
  que no se pierde.
- **Detalle**: la lista visible (ya buscada) sigue yendo al `Outlet` de #20.

### 9. MSW

`entriesHandlers.list` lee `q`: filtra por subcadena sin mayúsculas ni tildes en los tres textos y en los nombres de
etiqueta, y devuelve `highlights` con esos tramos. Handlers fijos para los casos del diseño: `searchExpectd` (la entrada
«expected» con sus tres tramos para `q=expectd`), `searchNoMatches` y `searchUnavailable`.

### 10. PRs

Una PR apilada sobre la rama de reinalx/spa-lessoner#18 (contrato, modelo, campo, barra, subrayado y página), con
`Closes #19`.

## Risks / Trade-offs

- [Pila larga: #17 → #13 → #18 → #19, y #20 y #10 sin implementar] → se desarrolla contra MSW desde el contrato de
  #60; si cambian `EntryListCriteria`, `headerAction`, `ActiveFilters` o el almacén de #18, se rebasa.
- [`renderHeader` es una función en el `handle` de la ruta] → los `handle` de React Router admiten cualquier valor;
  se cubre con un test de `AppLayout` (sin `renderHeader` no cambia nada).
- [Texto sin cortar en la barra móvil con el teclado abierto] → `min-width: 0` en el campo y el input.
- [Tramos que no encajan con el texto (versiones desfasadas)] → `HighlightedText` recorta o descarta los tramos fuera de
  rango en vez de fallar.
- [El contador en escritorio sin filtros activos no se ve] → es lo dibujado (el contador de la fila de filtros solo
  aparece con filtros activos); en móvil sí hay «N entradas» suelto porque la mesa lo dibuja.
