## 1. Contrato y mocks (PR 1)

- [ ] 1.1 Rama apilada sobre la de reinalx/spa-lessoner#13. `npm run api:sync` contra la rama de
  reinalx/mic-lessoner#57 y commitear `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que
  `paths['/entries']['get']` tiene `occurredFrom`, `occurredTo`, `timeZone`, `type`, `tagId` y `classSession` como en
  la tabla de design.md (Context). Hasta que exista la rama, trabajar con MSW.
- [ ] 1.2 El handler `list` de `entriesHandlers` filtra por esos parámetros (y `pending`) sobre las entradas que recibe
  y cuenta `totalElements`; `listUnavailable` sigue igual. Verificar que `npm test` sigue en verde.

## 2. Modelo, estado y datos (PR 1)

- [ ] 2.1 `dayMonth` en `shared/format` y `EntryListCriteria`/`entryListQuery` con los campos nuevos (design.md §1).
  Verificar con tests: «1 oct»; sin filtros, la consulta es idéntica a la de #17; `tagId` sale repetido.
- [ ] 2.2 `entryFilters.ts` y `entryFilterLabels.ts` (design.md §2). Verificar con tests unitarios, con `now`
  inyectado y `Europe/Madrid`: «Esta semana» de lunes a domingo (también un domingo), «Este mes» en un mes de 30 y de
  31 días, «Últimos 3 meses» desde el mismo día de hace tres meses; «Personalizado» con una sola fecha y sin fechas
  (inactivo, sin `timeZone`); `pending: true` solo con `pendingOnly`; valores «1 oct – 31 oct», «Desde 1 oct»,
  «Hasta 31 oct», «Gramática +1» en el orden del catálogo; «1 entrada», «Ver 1 entrada», «Ninguna entrada»,
  «Filtros, 1 activo»; las etiquetas cuentan como un solo filtro.
- [ ] 2.3 `entryFiltersStore` y `useEntryFilters` con `resetEntryFilters()` en el `setup` de Vitest (design.md §3).
  Verificar con tests de hooks: `apply`, `remove` y `clear`; dos componentes ven el mismo estado; desmontar y volver a
  montar `EntriesPage` conserva los filtros.
- [ ] 2.4 `usePruneMissingFilters` y `useEntryCount` (design.md §3 y §4). Verificar con tests contra MSW: una etiqueta
  que desaparece del catálogo sale del filtro; `useEntryCount` pide `size=1` con los criterios y conserva el número
  anterior mientras llega el nuevo o si falla; con los criterios aplicados no pide nada.

## 3. Piezas compartidas (PR 1)

- [ ] 3.1 `Sheet` con `size="tall"`, `headerAction` y `footer`; `EmptyState` con `tone="neutral"`;
  `SegmentedControl`; `Switch`; variante `filter` de `ChipToggle` (design.md §5 y §8). Verificar con Testing Library:
  roles (`radiogroup`/`radio`, `switch` con `aria-checked`, `aria-pressed`), teclado (flechas en el segmentado,
  espacio en el interruptor) y que los usos actuales de `Sheet`, `EmptyState` y `ChipToggle` no cambian.

## 4. Componentes de filtros (PR 2)

- [ ] 4.1 `classSessionFilterSlot` (`Field`, `Menu`, `useClassFilterLabel`) y la opción «Todas las clases» de
  `ClassSessionOptions` (design.md §7). Verificar con Testing Library + MSW: «Todas las clases», «Sin clase» y las
  clases por meses; elegir una devuelve su id y «Sin clase» `none`; el valor muestra su título o «Clase del vie 3
  oct»; un `404` avisa para quitarla; el selector de #75 sigue sin «Todas las clases».
- [ ] 4.2 `EntryFiltersButton` y `ActiveFilters` (design.md §5; `H52-Registros-movil` con `filtros="activos"`).
  Verificar con Testing Library: botón entre «Buscar» y «Más opciones», oculto desde 900 px; «Filtros, 2 activos» y
  distintivo «2»; chips en el orden de los filtros con «Quitar filtro Este mes»; el ✕ quita solo ese filtro; «12
  entradas» y «Quitar filtros» quitan todos; sin activos no se ve nada.
- [ ] 4.3 `EntryFiltersSheet` (design.md §5; `H55-Panel-movil` con `periodo` en `semana`, `mes`, `tresMeses` y
  `personalizado`, y `H55-Periodo-movil`). Verificar con Testing Library + MSW los escenarios de «Filtros en el móvil»:
  orden y textos de las secciones; tocar el periodo marcado lo desmarca; «Desde»/«Hasta» con `min`/`max`; «Ver 12
  entradas» cambia al elegir y dice «Ninguna entrada» con 0; solo el pie aplica; ✕, Escape y el velo no cambian nada;
  «Quitar filtros» limpia el panel sin aplicar.
- [ ] 4.4 `EntryFilterBar` (design.md §6; `H55-Tabla-escritorio`, `H55-Etiquetas-escritorio` y
  `H55-Periodo-escritorio`). Verificar con Testing Library + MSW y `setViewport('desktop')` los escenarios de
  «Filtros en escritorio»: cinco chips en orden; valores «Este mes», «Gramática +1», «1 oct – 31 oct»; cada
  desplegable aplica al momento; Etiquetas sigue abierto; Pendientes conmuta; Escape devuelve el foco al chip; «N
  entradas · Quitar filtros» solo con activos.

## 5. Página (PR 2)

- [ ] 5.1 `EntriesPage` con filtros, `NoMatchingEntries`, banda y lista visible filtrada, y `classSessionFilterSlot`
  desde el router (design.md §8; `H55-Registros-movil`, `H55-SinResultados-movil`, `H55-SinResultados-escritorio`).
  Verificar con Testing Library + MSW los escenarios de «Sin resultados con filtros», «Filtros recordados mientras la app
  está abierta» y «Listado filtrado y resto de "Registros"»: sin resultados con «Quitar filtros» y sin el vacío de #52;
  ir a «Clases» y volver conserva los filtros; un nuevo render de la app (recarga) arranca sin ellos; error y
  «Reintentar» con los mismos filtros; banda visible con filtros y oculta en sin resultados; › del detalle salta a la
  siguiente entrada filtrada.

## 6. Revisión y cierre

- [ ] 6.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#57, a 390 px y a 1280 px, frente
  a cada mesa: `H55-Registros-movil`, `H55-Panel-movil` (`periodo`: `semana`, `mes`, `tresMeses`, `personalizado`),
  `H55-Periodo-movil`, `H55-SinResultados-movil`, `H55-Tabla-escritorio`, `H55-Etiquetas-escritorio`,
  `H55-Periodo-escritorio` y `H55-SinResultados-escritorio`, y `H52-Registros-movil` / `H52-Tabla-escritorio` con
  `filtros` en `activos`, `etiquetas`, `periodo` y `sinResultados`: textos literales, orden de secciones, chips activos,
  contador, «Ver N entradas», desplegables, colores y medidas, y sin desplazamiento horizontal de la página.
- [ ] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#18 actualizado (incluido «Desarrollable contra mocks (MSW)»).
