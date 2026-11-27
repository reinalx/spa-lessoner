## 1. Contrato y mocks

- [x] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#60 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que `paths['/entries']['get']` tiene `q` y que
  existen `EntryHighlight`, `TagHighlight` y `TextRange` (design.md, Context). Hasta que exista la rama, trabajar con
  MSW.
- [x] 1.2 Handlers de MSW (design.md §9): `list` con `q` y `highlights`, `searchExpectd`, `searchNoMatches` y
  `searchUnavailable`. Verificar que `npm test` sigue en verde.

## 2. Modelo y datos

- [x] 2.1 `model/entrySearch.ts` y `model/entrySearchStore.ts` (design.md §1). Verificar con tests unitarios:
  `searchQuery` con «  expected   to  » → «expected to», «e» y «  e » → `undefined`; el almacén conserva el texto entre
  montajes y `closeSearch` lo vacía y cierra.
- [x] 2.2 `useDebouncedValue` y `EntryListCriteria.q`, `placeholderData` solo para cambios de `q` y
  `highlightsByEntry` (design.md §1 y §2). Verificar con tests de hooks contra MSW: una sola petición con
  `q=expectd` tras escribir «expectd» con temporizadores falsos (300 ms); sin `q` con «e»; la lista anterior se ve
  mientras llega la nueva búsqueda y no al cambiar un filtro; los tramos de dos páginas quedan unidos por `entryId`.

## 3. Subrayado

- [x] 3.1 `HighlightedText` en `shared/ui` y `Chip` con `label: ReactNode` (design.md §7). Verificar con Testing
  Library: un `mark` por tramo con el texto exacto, tramos fuera de rango ignorados, sin tramos el texto sin `mark`;
  `Chip` sigue igual con una cadena.
- [x] 3.2 `CorrectedPhrase` con `ranges`, `TagChip`/`TagList` con tramos y `EntryLogCard`/`EntryLogTable` con
  `highlight` (design.md §7; mesas `H58-Buscando-movil` y `H58-Buscando-escritorio`). Verificar con Testing Library:
  «expected» subrayado en la frase original (también dentro del `del` de un error), dentro del marcador de la forma
  correcta (el marcador sigue envolviendo «The guys are expected to come») y en la explicación; «Prepo» subrayado en el
  chip «Preposiciones» y «Gramática» sin `mark`; sin `highlight`, ningún `mark`.

## 4. Campo, barra móvil y encabezado

- [x] 4.1 `SearchField` en sus dos variantes (design.md §5; mesas `H58-Buscando-movil`, `H58-Buscando-escritorio` y
  layout base `Escritorio`). Verificar con Testing Library: etiqueta «Buscar en mis entradas», texto de ejemplo
  «Buscar en frases y explicaciones», `maxLength` 100, «Borrar la búsqueda» solo con texto y que vacía y enfoca, pista
  «/» en escritorio.
- [x] 4.2 `RouteHandle.renderHeader` en `AppLayout`, `EntriesHeader`, `EntrySearchBar` y `EntrySearchButton` con
  acción (design.md §3 y §4). Verificar con Testing Library a 390 px: tocar «Buscar» muestra «Salir de la búsqueda»,
  el campo enfocado y el botón de filtros, y oculta «Registros» y «Más opciones»; «Salir de la búsqueda» vacía el
  texto, devuelve el encabezado y el foco a «Buscar»; una ruta sin `renderHeader` pinta el encabezado de siempre.
- [x] 4.3 Buscador de escritorio en `headerAction` y `useSearchShortcut` (design.md §6). Verificar con Testing Library
  a 1280 px: el campo se ve a la derecha de «Registros» y la lupa móvil no; `/` lo enfoca sin escribir «/»; no actúa
  escribiendo en otro campo, con un desplegable de filtros abierto ni con un menú abierto.

## 5. Página y estados

- [x] 5.1 `EntriesPage` con búsqueda (design.md §8). Verificar con Testing Library contra MSW, a 390 px y a 1280 px:
  resultados de «expectd» agrupados por días con sus subrayados; «1 entrada» en móvil sin filtros y el contador de
  `ActiveFilters`/`EntryFilterBar` con filtros; sin banda de pendientes mientras hay búsqueda y con ella con «e»;
  petición con filtros y `q` a la vez; ‹ › del detalle recorren solo los resultados.
- [x] 5.2 `NoSearchMatches` (mesas `H58-SinCoincidencias-movil` y `H58-SinCoincidencias-escritorio`). Verificar con
  Testing Library: «Nada coincide con «phrasal verb»» y «Revisa lo que has escrito o prueba con otra palabra.» sin
  botón sin filtros; con filtros, «Quitar filtros» quita los filtros y mantiene «phrasal verb» en el campo; tiene
  prioridad sobre «Ninguna entrada con estos filtros» y «Aún no hay entradas».
- [x] 5.3 Error y memoria. Verificar con Testing Library: con `searchUnavailable`, el aviso de #52 y «Reintentar»
  repite `q=expectd` con el campo intacto; al ir a «Clases» y volver, el campo y los resultados siguen; tras
  reiniciar el almacén (recarga), «Registros» arranca sin búsqueda.

## 6. Cierre

- [ ] 6.1 Verificación manual en 390 px y en escritorio contra las cuatro mesas `H58-*` (y el layout base en reposo),
  `npm run lint`, `npm run typecheck` y `npm test` en verde, y checklist de la definición de hecho de
  reinalx/spa-lessoner#19 actualizado (feature, mobile-first, carga/vacío/error, Testing Library, MSW).
