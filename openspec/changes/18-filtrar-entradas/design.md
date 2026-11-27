## Context

- Este change va encima de changes aún sin implementar:
  - `17-ver-entradas-tabla` (reinalx/spa-lessoner#17): `EntriesPage` en la ruta índice con su hijo `entradas/:id`,
    `useEntryList(criteria)` (`useInfiniteQuery`, páginas de 20, `entryListKey(criteria)`), `listEntries(criteria,
    { page, size })` con `entryListQuery(criteria)`, `EntryListCriteria` (hoy vacío, «#55 y #58 le añaden sus campos»),
    `EntryList`, `LoadFailure`, el hueco `banner`, `RouteHandle.headerAction` con `EntrySearchButton` (oculto desde
    900 px) y el vacío «Aún no hay entradas», que se decide con `pages[0].totalElements === 0`.
  - `13-pendientes-completar` (reinalx/spa-lessoner#13): `EntryListCriteria.pending?: boolean` y la banda
    `PendingBanner` (solo móvil) en el hueco `banner`.
  - `10-registrar-mejora` (reinalx/spa-lessoner#10): `Entry.type` y `entryKind` desde el tipo.
  - `20-ver-detalle-entrada` (reinalx/spa-lessoner#20): ‹ › siguen la lista visible que `EntriesPage` pasa por el
    contexto del `Outlet`.
- En `main`: `useTags` (catálogo, `staleTime: Infinity`, en el orden del servidor), `ChipToggle`, `Popover`, `Sheet`
  (`<dialog>` modal con asa, cabecera de título + ✕ y tamaños `default`/`full`), `EmptyState` (círculo amarillo),
  `Icon` (`filter`, `check`, `close`, `chevron`), `shortDate` («vie 3 oct»), `deviceTimeZone` (class-sessions) y, en
  class-sessions, `ClassSessionOptions` (el selector de clase de #24/#75: «Sin clase», clases por meses con título y
  horario, «Ver clases anteriores»), `displayTitle` y el patrón de hueco `classSessionFieldSlot` que inyecta el router.
- No hay librería de estado global: solo TanStack Query y React.
- Contrato de reinalx/mic-lessoner#57 (`57-filtrar-entradas`, design §1), sobre `GET /api/entries` de #54 y `pending`
  de #40:

  | Parámetro | Valor |
  |---|---|
  | `occurredFrom`, `occurredTo` | `AAAA-MM-DD`, ambos días incluidos; uno solo deja el rango abierto |
  | `timeZone` | zona IANA, obligatoria con alguna fecha |
  | `type` | `ERROR` · `IMPROVEMENT` |
  | `tagId` | repetible (≤ 50): cualquiera de ellas |
  | `classSession` | id de una clase o `none` |
  | `pending` | `true` (de #40) |

  Respuesta `EntryPage` sin cambios; `totalElements` cuenta las que cumplen todos los filtros. `400
  VALIDATION_ERROR` si `occurredTo < occurredFrom` o falta `timeZone`.
- Diseño: mesas `H55-*` (página «#55 Filtrar mis entradas») sobre `H52-Registros-movil` y `H52-Tabla-escritorio` con
  su propiedad `filtros` (`activos`, `etiquetas`, `periodo`, `sinResultados`) y `H55-Panel-movil` con su propiedad
  `periodo`. Se citan por nombre y propiedad.

## Goals / Non-Goals

**Goals:**
- Trasladar las mesas `H55-*` sin añadir ni quitar nada: textos, orden, colores, medidas y estados.
- Un único estado de filtros que lean el botón del encabezado, el panel, la barra de escritorio, la página y, a través
  de la lista visible, el detalle de #61.
- Dejar los criterios listos para que #58 sume el texto de búsqueda.

**Non-Goals:**
- Lo que el proposal deja fuera de alcance.
- Cambiar el listado, la banda o el detalle más allá de lo que piden los filtros.

## Decisions

### 1. Criterios y contrato

- `npm run api:sync` contra la rama de reinalx/mic-lessoner#57. `EntryListCriteria` gana `occurredFrom`,
  `occurredTo`, `timeZone`, `type`, `tagId` y `classSession`, con los nombres del contrato, y `entryListQuery` los
  aplana (sin claves vacías: la petición sin filtros es idéntica a la de #17). `openapi-fetch` serializa `tagId` como
  `tagId=a&tagId=b`.
- La clave `entryListKey(criteria)` ya incluye los criterios: cada combinación es su propia caché.

### 2. Modelo de filtros (`features/entries/model/entryFilters.ts`)

```ts
type PeriodPreset = 'week' | 'month' | 'threeMonths'
type PeriodFilter = { preset: PeriodPreset } | { preset: 'custom'; from: string | null; to: string | null }

interface EntryFilters {
  period: PeriodFilter | null
  type: EntryType | null
  tagIds: string[]
  classSession: string | 'none' | null
  pendingOnly: boolean
}
```

- `NO_FILTERS` y `activeFilters(filters)`: lista ordenada (`period`, `type`, `tags`, `classSession`, `pending`) de los
  activos. «Personalizado» sin ninguna fecha no está activo.
- `toCriteria(filters, now, timeZone)`: los atajos se traducen a fechas en la zona del dispositivo al pedir, no al
  elegirlos, así que «Esta semana» sigue siendo correcta si la app queda abierta de un día para otro:
  - «Esta semana»: lunes a domingo de la semana de hoy.
  - «Este mes»: día 1 al último día del mes de hoy.
  - «Últimos 3 meses»: desde el mismo día de hace tres meses hasta hoy.
  - «Personalizado»: las fechas tal cual; `timeZone` solo si hay alguna fecha. `pendingOnly` → `pending: true`.
- Textos (`model/entryFilterLabels.ts`), todos de las mesas o derivados de ellas:
  - Valor del periodo: «Esta semana», «Este mes», «Últimos 3 meses», «1 oct – 31 oct» (con `dayMonth` nuevo en
    `shared/format`: día y mes corto, sin día de la semana; guion `–` con espacios), «Desde 1 oct», «Hasta 31 oct».
  - Tipo: «Error», «Mejora». Etiquetas: la primera elegida en el orden del catálogo y « +N» si hay más.
    Pendientes: «Pendientes». Clase: lo da el hueco de class-sessions (§7).
  - `entryCountLabel(n)`: «1 entrada» / «N entradas». `seeEntriesLabel(n)`: «Ver 1 entrada» / «Ver N entradas» /
    «Ninguna entrada». `filtersButtonLabel(n)`: «Filtros» / «Filtros, 1 activo» / «Filtros, N activos».

### 3. Estado en memoria (`model/entryFiltersStore.ts`)

- Un almacén de módulo con `useSyncExternalStore`: `useEntryFilters()` devuelve los filtros aplicados y
  `apply(filters)`, `remove(key)` y `clear()`. Vive mientras la pestaña del navegador está abierta: sobrevive a cambiar
  de pestaña de la app, abrir el detalle, ir a «Pendientes» y volver, y se pierde al recargar, como acordó la historia.
- **No en la URL**, aunque el alcance de la issue lo mencionaba: la URL sobrevive a la recarga y a compartir el enlace,
  y la propuesta acordada pide que «Registros» arranque sin filtros al recargar. Tampoco en `sessionStorage` (también
  sobrevive a la recarga). La salida del detalle de #20 que conserva la `search` sigue funcionando: los filtros no están
  en ella.
- Sin librería nueva: un almacén de unas pocas líneas basta y no hay otro estado global en la app.
- Limpieza: `usePruneMissingFilters` quita del estado las etiquetas que ya no están en `useTags` (cuando hay datos) y la
  clase cuyo hueco avisa de que ya no existe (§7).

### 4. Recuento

- «N entradas» de la página: `pages[0].totalElements` del listado filtrado. Mientras llega la primera página de unos
  filtros nuevos se mantiene el último número mostrado (las mesas no dibujan un contador «cargando»).
- «Ver N entradas» del panel: `useEntryCount(criteria)` = `useQuery` con `listEntries(criteria, { page: 0, size: 1 })`
  y `totalElements`, clave `[...entriesQueryKeys.all, 'count', criteria]`, `placeholderData: keepPreviousData`, solo
  mientras el panel está abierto. Si los criterios del borrador son los aplicados, usa el total del listado sin pedir.
  Si la petición falla, el botón conserva el último número y sigue aplicando.
- Al colgar de `['entries']`, alta, edición, borrado y completar invalidan el listado y el recuento.

### 5. Móvil

- **`EntryFiltersButton`** (`H52-Registros-movil` con `filtros="activos"`): `headerAction` de «Registros» pasa a ser
  `EntrySearchButton` + `EntryFiltersButton`, oculto desde 900 px. Botón de 44×44, radio 12, icono `filter` de
  22 px, `aria-label` de `filtersButtonLabel`; con activos, distintivo `aria-hidden` de 18 px de alto, `min-width:
  18px`, `padding: 0 5px`, fondo `--color-ink`, texto blanco 11/700, `top: 4px; right: 2px` y anillo de 2 px del color
  de fondo. Abre `EntryFiltersSheet`.
- **`ActiveFilters`** (misma mesa): solo con activos, entre el encabezado y la lista, `gap: 6px` y `padding-bottom:
  6px`.
  - Fila `role="group"` `aria-label="Filtros activos"`, desplazable en horizontal, `gap: 8px`, `padding: 0 16px`.
  - Un chip por filtro activo: alto mínimo 36, radio 999, fondo `--color-ink`, texto blanco 14/600,
    `padding: 0 4px 0 12px`, `gap: 4px`, y botón ✕ de 32×32 (icono 14, trazo 2,5) con `aria-label="Quitar filtro
    <valor>"`.
  - Debajo, `padding: 0 12px 0 20px`: «N entradas» (`role="status"`, 14 px, `--color-ink-soft`) y «Quitar filtros»
    (14/700, azul `#1D4ED8`, alto mínimo 40).
- **`EntryFiltersSheet`** (`H55-Panel-movil` con `periodo` en sus cuatro valores; `H55-Periodo-movil`):
  - `Sheet` con `size="tall"` nuevo: a 48 px del borde superior, radio 20 arriba, sombra
    `0 -8px 32px rgba(22,24,29,.18)`, velo `rgba(22,24,29,.45)`, asa de 40×5 `#C9CDD5` a 10 px. `Sheet` gana
    `headerAction` y `footer` opcionales.
  - Cabecera (`padding: 8px 12px 8px 20px`): «Filtros» (Bricolage 22/700), «Quitar filtros» (15/700, azul, alto 44) y ✕
    (44×44) con `closeLabel="Cerrar sin aplicar"`.
  - Cuerpo desplazable, `gap: 22px`, `padding: 8px 20px 24px`. Títulos de sección 13/800, mayúsculas,
    `letter-spacing: .04em`:
    - **Periodo**: `fieldset` + `legend`; `radiogroup` de chips (alto 40, `padding: 0 14px`, 15/600; marcado: fondo
      `--color-ink` y texto blanco; sin marcar: blanco con borde interior 1,5 px `#C9CDD5`); tocar el marcado lo
      desmarca. Con «Personalizado», rejilla de dos columnas `gap: 10px`: «Desde» y «Hasta» (etiqueta 14/600; `input
      type="date"` alto 48, radio 12, 16 px, borde interior 1,5 px `#C9CDD5`).
    - **Tipo**: `SegmentedControl` nuevo en `shared/ui` (`radiogroup` en rejilla de 3, fondo `#F4F5F7`, `padding: 4px`,
      radio 14, opciones de alto 44, radio 10, 15/700): «Todos», «Error» con punto de 8 px `#C2410C`, «Mejora» con
      punto `#1D4ED8`; la marcada en blanco con sombra `0 1px 2px rgba(22,24,29,.12), 0 0 0 1px #E2E4E9` y texto del
      color de su punto (`--color-ink` en «Todos»); las demás en `--color-ink-soft`.
    - **Etiquetas**: ayuda «Salen las que tengan cualquiera de las elegidas.» (14 px, `--color-ink-soft`) y un chip
      por etiqueta del catálogo, en su orden (alto 36, `padding: 0 12px`, 14/600, `aria-pressed`; marcada: fondo
      `#E0E7FF`, texto y borde 1,5 px `#3730A3` y ✓ de 14 px; sin marcar: blanco con borde `#C9CDD5`). Es el color de
      la mesa, no el de cada etiqueta: `ChipToggle` gana una variante `filter`.
    - **Clase**: el campo del hueco de §7 (`variant="field"`).
    - **Pendientes**: título «Pendientes», debajo «Solo las que falta completar» (14 px, `--color-ink-soft`), y a la
      derecha `Switch` nuevo en `shared/ui` (`role="switch"`, 52×32, fondo `--color-ink` encendido / `#C9CDD5`
      apagado, botón blanco de 26 px).
  - Pie (`padding: 12px 20px 24px`, línea superior): botón de alto 56, radio 14, fondo `--color-ink`, 17/700, con
    `seeEntriesLabel`.
  - Borrador local inicializado con los filtros aplicados al abrir. «Quitar filtros» limpia el borrador; el pie hace
    `apply(borrador)` y cierra; ✕, el velo y Escape cierran sin aplicar.

### 6. Escritorio (`EntryFilterBar`)

- `H55-Tabla-escritorio` (`filtros="activos"`), `H55-Etiquetas-escritorio`, `H55-Periodo-escritorio`: bajo el título,
  `role="group"` `aria-label="Filtros"`, `flex-wrap`, `gap: 8px`, desde 900 px.
- Chip: alto 36, `padding: 0 12px`, radio 999, 14/600, chevron de 16 px; inactivo blanco con borde interior 1,5 px
  `#C9CDD5` y su nombre; activo `--color-ink`, blanco y su valor. «Pendientes» es un botón `aria-pressed` sin chevron.
- Desplegable: `Popover` `role="dialog"` con `aria-label` del filtro, `top: 44px`, 300 px, `padding: 8px`, `gap: 4px`,
  radio 14, sombra `0 0 0 1px #E2E4E9, 0 12px 32px rgba(22,24,29,.18)`. Opciones: botones `aria-pressed` de alto 40,
  `padding: 0 10px`, radio 10, 15/600; la marcada con fondo `#FFF6CC` y ✓ de 14 px a la derecha.
  - Periodo: los cuatro atajos; pulsar el marcado lo desmarca; «Personalizado» abre debajo «Desde» y «Hasta» (rejilla
    de dos, `gap: 8px`, `padding: 6px 4px 4px`; etiqueta 13/600; `input type="date"` alto 40, radio 10, 14 px). Un
    atajo aplica y cierra; las fechas aplican al cambiar.
  - Tipo: «Todos», «Error», «Mejora»; aplica y cierra.
  - Etiquetas: ayuda (13 px, `--color-ink-soft`, `margin: 2px 10px 6px`) y una opción por etiqueta; cada marca aplica
    y el desplegable sigue abierto.
  - Clase: el hueco de §7 (`variant="menu"`); aplica y cierra.
  - Escape o un clic fuera lo cierran y devuelven el foco al chip.
- Con activos, tras los chips: «N entradas» (`role="status"`, 14 px, `--color-ink-soft`, `margin-left: 4px`) y «Quitar
  filtros» (14/700, azul, alto 36).

### 7. Clase: hueco desde class-sessions

`entries` no importa class-sessions; el router inyecta `classSessionFilterSlot` en `EntriesPage`, como
`classSessionFieldSlot`:

- `Field` (`variant="field"`, panel; mesa `H55-Panel-movil`): `combobox` de alto 48, radio 12, borde interior 1,5 px
  `#C9CDD5`, texto 15/700 («Todas las clases», el nombre de la clase o «Sin clase») y chevron de 18 px; abre bajo él
  un `listbox` con `ClassSessionOptions`.
- `Menu` (`variant="menu"`, escritorio): el desplegable de 300 px con `ClassSessionOptions`.
- `ClassSessionOptions` gana la opción «Todas las clases» delante de «Sin clase» (prop `allOption`); el resto es el de
  #24/#75: clases por meses, de la más reciente a la más antigua, título y horario, «Ver clases anteriores».
- `useClassFilterLabel(id)`: `displayTitle` de la clase (con `getClassSessionSummary`, ya cacheado en otras pantallas),
  o «Sin clase» para `none`; si la respuesta es `404`, avisa para quitarla del filtro (§3).

### 8. Página y estados (`EntriesPage`)

- Lee `useEntryFilters`, construye los criterios (§2) y se los pasa a `useEntryList`; pasa la lista visible (ya
  filtrada) al `Outlet` de #20, así que ‹ › recorren solo las filtradas.
- Orden en móvil: encabezado → `ActiveFilters` → lista (con la banda). En escritorio: título → `EntryFilterBar` → tabla.
- **Sin resultados** (`H55-SinResultados-movil`, `H55-SinResultados-escritorio`): con algún filtro activo y
  `totalElements === 0`, `NoMatchingEntries` = `EmptyState` con `tone="neutral"` nuevo (círculo `#EDEFF3`), icono
  `filter`, «Ninguna entrada con estos filtros», «Prueba con otro periodo o quita alguno de los filtros.» y botón
  oscuro «Quitar filtros» (alto 44, `padding: 0 18px`, 600). Móvil: `margin-top: 24px`, `padding: 32px 24px`;
  escritorio: `max-width: 520px` centrado, `margin-top: 32px`, `padding: 40px 32px`. Sin filtros se mantiene el vacío
  de #52.
- **Banda de pendientes**: sigue en el hueco `banner` con filtros y cuenta todas las pendientes; en «Sin resultados»
  no se ve, como en `H52-Registros-movil` con `filtros="sinResultados"`.
- **Cargando** al cambiar de filtros: los esqueletos de #52 (no hay estado propio en las mesas). **Error**: `LoadFailure`
  de #52; «Reintentar» repite la petición con los mismos filtros.

### 9. PRs

Dos PRs apiladas sobre la rama de reinalx/spa-lessoner#13: (1) contrato, MSW, criterios, modelo y textos, almacén,
recuento y `shared/ui` (`Sheet`, `EmptyState`, `SegmentedControl`, `Switch`, `ChipToggle`, `dayMonth`); (2) hueco de
clase, botón, chips activos, panel, barra de escritorio, sin resultados y página, con `Closes #18`.

## Risks / Trade-offs

- [Cuatro changes debajo sin aprobar (#17, #13, #10, #20) y el backend de #57] → se apila sobre #13 y se trabaja con
  MSW desde el contrato de #57; si cambian `EntryListCriteria`, el hueco `banner` o el contexto del `Outlet`, se
  rebasa.
- [Detalles que las mesas no dibujan] → se resuelven con lo dibujado más cercano y se listan para revisarlos al aprobar
  (comentario de la propuesta): valor de un periodo abierto, desplegables de Tipo y Clase, desmarcar en escritorio,
  chips de varias etiquetas en móvil, límites de los atajos y fechas fuera de rango.
- [`input type="date"` admite escribir una fecha fuera de `min`/`max` en escritorio] → un valor que no cumple
  `validity` no se aplica y se conserva el anterior; con el selector del sistema no se puede elegir.
- [Contador viejo mientras cargan unos filtros nuevos] → dura una petición; el listado muestra esqueletos a la vez.
- [El almacén de módulo comparte estado entre tests] → `resetEntryFilters()` en el `setup` de Vitest.
