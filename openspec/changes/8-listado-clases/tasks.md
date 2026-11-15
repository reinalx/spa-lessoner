## 1. Contrato y mocks

- [x] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#24 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que `paths['/class-sessions']['get']` tiene los
  parámetros `timeZone`, `page` y `size`, y que existen `ClassSessionPage`, `ClassSessionOverview` y
  `ClassSessionMonth` como en la tabla de design.md (Context).
- [x] 1.2 Handlers `list`, `listEmpty`, `listUnavailable` y `listPageUnavailable` y la factoría de
  `ClassSessionOverview` (design.md §5), y el `IntersectionObserver` de prueba en `shared/test`. Verificar que
  `npm run typecheck` y `npm test` siguen en verde.

## 2. Modelo

- [x] 2.1 `deviceTimeZone`, `monthKey`, `formatMonth` y `formatClassStart` (design.md §2 y §4). Verificar con tests
  unitarios: «Octubre 2026», «Septiembre 2026»; `monthKey` del 31 oct 2026 23:30 UTC es `2026-11` en `Europe/Madrid`;
  «jue 8 oct · 18:00».
- [x] 2.2 `flattenPages`, `groupByMonth` y `classBadges` (design.md §2 y §4). Verificar con tests: un `id` repetido
  entre páginas sale una vez; un mes partido entre dos páginas es un solo grupo con el `classCount` del servidor;
  distintivos para errores y mejoras, solo errores, solo mejoras, sin entradas («Sin errores») y con pendientes, en
  singular y plural.

## 3. Datos

- [x] 3.1 `listClassSessions` y `useClassSessionList` (design.md §2). Verificar con tests de hooks contra MSW: envía
  `timeZone`, `page` y `size=20`; pide la página siguiente solo si `page + 1 < totalPages`; se vuelve a pedir tras
  `invalidateDependentQueries(queryClient, 'entries')` y tras invalidar `['class-sessions']`.

## 4. Interfaz

- [x] 4.1 Icono `chevronRight` y `useOnVisible` en `shared/ui`. Verificar con tests: `useOnVisible` llama al callback
  cuando el observador informa de que el elemento es visible y se desconecta al desmontar.
- [x] 4.2 `ClassSessionBadges`, `ClassSessionCard` y `ClassSessionsTable` (design.md §4). Verificar con Testing
  Library los escenarios de «Tarjeta de una clase en móvil» y «Tabla de clases en escritorio»: título o nombre por
  defecto, «jue 8 oct · 18:00 · 1 h 05 min», distintivos y ninguna etiqueta; enlace a `/clases/<id>`; tabla con sus
  seis cabeceras, fila de mes y «Sin errores» en Pendientes.
- [x] 4.3 `ClassSessionList` y `ClassSessionsPage`, y la ruta `clases` en `router.tsx` (design.md §3). Verificar con
  Testing Library + MSW los escenarios de «Listado de clases…», «Carga por páginas» y «Estados del listado»: grupos con
  «Octubre 2026 · 4 clases» y un mes partido entre páginas; tarjetas a 390 px y tabla con `setViewport('desktop')`;
  cargar la página siguiente al disparar el centinela y no pedir más al acabar; fallo al cargar más con lo cargado
  visible y «Reintentar»; esqueleto solo sin datos; «Aún no tienes clases» con la banda «Empezar clase»; error con
  «Reintentar».
- [x] 4.4 Prueba de navegación con el router y MSW (handlers de lista, resumen y entradas de #7): pulsar una tarjeta
  abre `/clases/<id>` sin el aviso «Clase finalizada a las…» y con «Entradas · 6»; «Volver» regresa a `/clases`;
  «Editar título y nota» con un título nuevo lo muestra en el listado al volver; completar una pendiente en el detalle
  deja «1 pendiente» en la tarjeta.

## 5. Revisión y cierre

- [x] 5.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#24, a 390 px y a 1280 px, las
  mesas `H22-Clases-*`, `H22-Vacia-*`, `H22-Cargando-movil`, `H22-Error-movil`, `H22-Detalle-*` y `H22-Editar-*`: sin
  desplazamiento horizontal de la página, distintivos que se parten en otra línea y carga al llegar al final.
- [x] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#8 actualizado.
