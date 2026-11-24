## 1. Contrato y mocks (PR 1)

- [x] 1.1 Rama apilada sobre la de reinalx/spa-lessoner#17. Sincronizar el contrato con `npm run api:sync` contra la
  rama de reinalx/mic-lessoner#40 y commitear `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que
  `paths['/entries']['get']` tiene `pending` y que existen `paths['/entries/pending/count']` y `PendingEntryCount`
  como en la tabla de design.md (Context). Hasta que exista la rama, trabajar con MSW.
- [x] 1.2 Handlers de MSW: el `list` de #17 respeta `pending` (filtra por `entry.pending` y pagina el resultado),
  `pendingCount(n)`, `pendingCountUnavailable` y `pendingListUnavailable`. Verificar que `npm test` sigue en verde.

## 2. Datos y textos (PR 1)

- [x] 2.1 `countPendingEntries`, `EntryListCriteria.pending` y `model/pendingEntries.ts` (design.md §1). Verificar con
  tests: la clave de la lista incluye `pending: true` y `size` 50; `oldestFirst` devuelve el inverso exacto de dos
  páginas sin repetidos.
- [x] 2.2 `usePendingCount` y `usePendingEntries` (design.md §1). Verificar con tests de hooks contra MSW: el recuento
  pide `/entries/pending/count`; la lista pide `pending=true&size=50` página a página hasta `totalPages` y solo está
  `ready` con todas (60 pendientes → 2 peticiones y 60 entradas de la más antigua a la más reciente); un fallo en la
  segunda página da `error` y `retry` la vuelve a pedir; ambos se vuelven a pedir tras
  `invalidateDependentQueries(queryClient, 'entries')`.
- [x] 2.3 `model/pendingTexts.ts` (design.md §2). Verificar con tests unitarios cada celda de la tabla de §2 (0, 1 y 3)
  y `missingShort`/`missingColumn` en los tres casos, con una explicación en blanco contando como que falta.

## 3. Flujo compartido y aviso (PR 1)

- [x] 3.1 `ToastOptions.icon` en `shared/ui` (design.md §8). Verificar con Testing Library que el aviso con
  `icon: 'check'` pinta el icono y que los demás avisos no cambian.
- [x] 3.2 Mover `CompletePendingSheet`, `PendingEntryStep` y `pendingQueue` (con sus tests y CSS) a
  `features/entries`, con `closeLabel`, `onSaved`, `stamp` y `variant`, y `EntryPhrases.stamp` (design.md §7);
  `ClassSummary` los usa desde `@/features/entries`. Verificar que los tests de #20 (`ClassSummary`,
  `CompletePendingSheet`, `PendingEntryStep`, `ClassSessionPage`) pasan sin cambiar sus aserciones, y con tests nuevos
  que `stamp` sustituye a «Pendiente» + hora y que `variant="pending"` usa el ancho de 560 px en escritorio.
- [x] 3.3 `useRecordCompletedEntry` (design.md §8). Verificar con tests de hooks: una entrada guardada completa sale
  de la caché de la lista, el recuento baja de 3 a 2 y sale «Entrada completada» (`success`, `check`); guardada aún
  pendiente no cambia nada ni avisa; el recuento no baja de 0.

## 4. Navegación y banda (PR 2)

- [ ] 4.1 `PendingTabBadge`, `PendingNavChip`, `AppLayout.pendingIndicator` y «Registros» activa en `/pendientes`
  (design.md §3; mesas `H38-Inicio-movil`, `H38-Pendientes-escritorio`, `H52-Tabla-escritorio`). Verificar con
  Testing Library + MSW, en móvil y con `setViewport('desktop')`: con 3, distintivo «3» y enlace «Registros, 3
  pendientes» / chip «3 pendientes» que abre `/pendientes`; con 1, «1 pendiente»; con 0, sin distintivo y chip «Al
  día»; cargando o con error, ni distintivo ni chip; «Registros» con `aria-current` en `/pendientes`; ningún enlace
  dentro de otro.
- [ ] 4.2 `PendingBanner` en el hueco `banner` de `EntriesPage` (design.md §4; mesa `H38-Inicio-movil`). Verificar con
  Testing Library + MSW: con 3, «3 entradas pendientes», «Les falta la explicación o las etiquetas» y «Completar»,
  enlace a `/pendientes`; con 1, «1 entrada pendiente» y «Le falta…»; sin banda con 0, con error y en escritorio.

## 5. Pantalla «Pendientes» (PR 2)

- [ ] 5.1 Ruta `/pendientes`, `RouteHandle.mobileChrome` y desplazamiento de los avisos (design.md §5). Verificar con
  tests del router: en móvil no hay barra inferior ni «Añadir» en `/pendientes` y sí en `/`; en escritorio el menú
  lateral y «Nueva entrada» siguen.
- [ ] 5.2 `PendingEntryCard`, `PendingEntryTable` y cabeceras (design.md §6; mesas `H38-Pendientes-movil` y
  `H38-Pendientes-escritorio`, `estado="lista"`). Verificar con Testing Library los escenarios de «Pantalla
  "Pendientes"» y «Lo que le falta a cada entrada»: orden de la más antigua a la más reciente, subtítulo, «jue 8 oct ·
  20:02», `del` solo en error, forma correcta sin resaltar, distintivos de móvil y de la columna «Le falta», seis
  cabeceras (la última solo para lectores), «Volver» y «Registros» llevan a `/`.
- [ ] 5.3 Estados y `AllCaughtUp` (design.md §6; mesas `H38-Vacia-movil`, `H38-Vacia-escritorio`, `H38-Error-movil`).
  Verificar con Testing Library + MSW los escenarios de «Estados de "Pendientes"»: esqueletos con `status` oculto y
  sin «Completarlas todas»; «Todo al día» con «al día» marcado, texto y «Volver a Registros» solo en móvil; error con
  «Reintentar» que vuelve a pedir.
- [ ] 5.4 `PendingEntryStamp` en `class-sessions` y su inyección por el router (design.md §7). Verificar con tests:
  «Clase con Sarah · mar 13 oct · 18:35», «Clase del jue 8 oct · 20:02», y «jue 8 oct · 20:02» sin clase, cargando o
  con error.
- [ ] 5.5 «Completarlas todas» y «Completar» con el flujo (design.md §7 y §8; mesas `H38-Completar-movil`,
  `H38-Completar3-movil`, `H38-Completar-escritorio`, `H19-Completar-movil` con `origen="pendientes"`). Verificar con
  Testing Library + MSW los escenarios de «Completar desde "Pendientes"», «Al completar una entrada» y «Pendientes al
  día con el resto de la app»: «1 de 3» con la más antigua y su sello, «Saltar» la deja, «Guardar y siguiente» la
  quita de la lista con «Entrada completada» y baja el contador, «Guardar y terminar» con todas completas muestra
  «Todo al día», cerrar vuelve a la lista, «Completar» abre «1 de 1», un error de guardado conserva lo escrito y
  permite reintentar, y completar desde «Editar entrada» en Registros baja el contador y la banda.

## 6. Revisión y cierre

- [ ] 6.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#40, a 390 px y a 1280 px, frente
  a cada mesa: `H38-Inicio-movil` (distintivo y banda), `H38-Pendientes-movil` (`lista`, `vacia`, `error`, y el aviso
  tras «Completar»), `H38-Completar-movil`, `H38-Completar3-movil`, `H38-Vacia-movil`, `H38-Error-movil`,
  `H38-Pendientes-escritorio` (`lista`, `completar`, `vacia`, chip), `H38-Completar-escritorio` y
  `H38-Vacia-escritorio`: textos literales, colores, tamaños, orden, sin desplazamiento horizontal de la página, y el
  resumen de clase de #20 igual que antes.
- [ ] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#13 actualizado.
