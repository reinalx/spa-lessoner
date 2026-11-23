## 1. Contrato y mocks (PR 1)

- [ ] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#54 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que `paths['/entries']['get']` tiene `page` y `size`
  y que existe `EntryPage` como en la tabla de design.md (Context). Hasta que exista la rama, trabajar con MSW.
- [ ] 1.2 Handlers de MSW en `entriesHandlers`: `list(entries)` (pagina por `page`/`size`), `listEmpty`,
  `listUnavailable` y `listPageUnavailable(page)`, y una factoría de páginas. Verificar que `npm test` sigue en verde.

## 2. Modelo y datos (PR 1)

- [ ] 2.1 `model/entryDates.ts` (design.md §2). Verificar con tests unitarios: «Hoy», «Ayer» y «Vie 3 oct»;
  «Hoy 18:43», «Ayer 19:05» y «Vie 3 oct» en `tableDate`; una entrada de las 00:30 de hoy en `Europe/Madrid` cae en
  «Hoy»; `groupByDay` respeta el orden recibido.
- [ ] 2.2 `model/entryList.ts` y `listEntries` (design.md §1). Verificar con tests: `nextEntryPage` con `page + 1 <
  totalPages`; `flattenEntryPages` quita un `id` repetido entre páginas; la clave incluye los criterios.
- [ ] 2.3 `useEntryList` (design.md §1). Verificar con tests de hooks contra MSW: pide `page=0&size=20`, después
  `page=1`, y no pide más al llegar a `totalPages`; se vuelve a pedir tras `invalidateDependentQueries(queryClient,
  'entries')` conservando las tandas cargadas.

## 3. Texto cortado con tooltip (PR 1)

- [ ] 3.1 `ClampedText` en `shared/ui` (design.md §6, mesa `H52-Tooltip-escritorio`). Verificar con Testing Library,
  simulando las medidas: cortado → enfocable y tooltip con el texto completo al pasar el ratón y al enfocar, que se
  oculta con `mouseleave`, `blur` y Escape; no cortado → sin `tabIndex` ni tooltip; tooltip `aria-hidden`. Comprobar en
  el navegador con `prefers-reduced-motion: reduce` que aparece sin animación.

## 4. Componentes de «Registros» (PR 2)

- [ ] 4.1 `LoadFailure` (bloque y franja) en `shared/ui` y `EntryLogSkeletons` (design.md §3 y §4; mesas
  `H52-Error-movil`, `H52-ErrorMas-movil` y estado `cargando` de `H52-Registros-movil` y `H52-Tabla-escritorio`).
  Verificar con tests: textos exactos, `role="alert"` y llamada a `onRetry`.
- [ ] 4.2 `EntryOptions` (design.md §3). Verificar con Testing Library: «Opciones de la entrada» abre un menú con
  «Editar entrada»; elegirlo abre la edición de la entrada; acepta elementos adicionales; abrirlo no navega.
- [ ] 4.3 `EntryLogCard` (mesa `H52-Registros-movil`, estado `lista`). Verificar con Testing Library los escenarios de
  «Registros en el móvil»: orden de los elementos, «Pendiente» junto a la hora, `del` solo si es error, «was»
  resaltada, explicación con `line-clamp` 2, sin líneas de explicación ni etiquetas si faltan; enlace «Ver el detalle:
  Everybody was happy.» a `/entradas/<id>`.
- [ ] 4.4 `EntryLogTable` (mesa `H52-Tabla-escritorio`, estados `lista` y `tooltip`). Verificar con Testing Library los
  escenarios de «Registros en escritorio» y «Textos largos cortados con tooltip en escritorio»: seis cabeceras (la
  última solo para lectores), «Hoy 18:43» con «Pendiente» debajo, «Ayer 19:05», «Vie 3 oct», `ClampedText` de 3 líneas
  en las tres columnas de texto y fondo de fila activa con el menú abierto.
- [ ] 4.5 `EntryList` con grupos por día, carga de la tanda siguiente, fallo de tanda y centinela (design.md §3 y §4).
  Verificar con Testing Library + MSW los escenarios de «Agrupación por días», «Carga progresiva de las entradas» y
  «Fallo en la tanda siguiente», en móvil y con `setViewport('desktop')`.

## 5. Página, rutas y encabezado (PR 2)

- [ ] 5.1 `entryDetailPath`, ruta de «Registros» con el hijo `entradas/:id`, «Registros» activa en `/entradas/*`,
  `RouteHandle.headerAction` con `EntrySearchButton` (design.md §5 y §7). Verificar con tests del router: tocar una
  tarjeta, hacer clic en la celda «Fecha» de una fila y usar el enlace «Ver el detalle» llevan a `/entradas/<id>` sin
  perder las entradas cargadas; pulsar ⋮ no cambia la URL; «Buscar» se ve en móvil y no en escritorio.
- [ ] 5.2 `EntriesPage` con sus estados, hueco `banner` y `emptyAction` (`AddEntryButton variant="inline"` sin la tecla
  N) (design.md §4 y §7; mesas `H52-Cargando-movil`, `H52-Vacia-movil`, `H52-Vacia-escritorio`, `H52-Error-movil`).
  Verificar con Testing Library + MSW los escenarios de «Estados de "Registros"» y «Listado al día con los cambios»:
  esqueletos (3 tarjetas / 5 filas), vacío con «Añadir entrada» y el flotante visible, añadir desde el vacío, error y
  reintento, y que la tecla N abre una sola hoja.

## 6. Revisión y cierre

- [ ] 6.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#54, a 390 px y a 1280 px, frente
  a cada mesa: `H52-Registros-movil` (`lista`, `cargando`, `vacia`, `error`, `errorMas`), `H52-Cargando-movil`,
  `H52-Vacia-movil`, `H52-Error-movil`, `H52-ErrorMas-movil`, `H52-Tabla-escritorio` (`lista`, `tooltip`, `cargando`,
  `vacia`, `error`, `errorMas`), `H52-Vacia-escritorio` y `H52-Tooltip-escritorio`: textos literales, colores, cortes
  a 2 y 3 líneas, tooltip con su retardo y sin animación con movimiento reducido, y sin desplazamiento horizontal de la
  página.
- [ ] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#17 actualizado.
