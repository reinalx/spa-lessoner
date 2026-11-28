## Why

La historia [reinalx/mic-lessoner#38](https://github.com/reinalx/mic-lessoner/issues/38) pide ver de un vistazo qué
entradas quedan por completar, para no dejar errores sin su explicación: cuántas hay desde la navegación, un listado
para completarlas una a una o todas seguidas, y un aviso claro cuando no queda ninguna. Hoy solo se completan las
pendientes de una clase desde su resumen (#20). Esta subtarea,
[reinalx/spa-lessoner#13](https://github.com/reinalx/spa-lessoner/issues/13), lo construye en la SPA.

Sigue al pie de la letra el diseño aprobado en [reinalx/mic-lessoner#39](https://github.com/reinalx/mic-lessoner/issues/39):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página
[**#38 Ver mis entradas pendientes**](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h38) (mesas
`H38-Inicio-movil`, `H38-Pendientes-movil` con su prop `estado`, `H38-Completar-movil`, `H38-Completar3-movil`,
`H38-Vacia-movil`, `H38-Error-movil`, `H38-Pendientes-escritorio`, `H38-Completar-escritorio` y
`H38-Vacia-escritorio`), el flujo «Completar pendientes» de #20 (mesa `H19-Completar-movil` con
`origen="pendientes"`), las decisiones de `<!-- design: 39 -->` y la propuesta funcional acordada
(`<!-- functional-brief: 38 -->`).

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#40](https://github.com/reinalx/mic-lessoner/issues/40)
(change `40-pendientes-completar`): `GET /api/entries?pending=true` (el `listEntries` de #54 con su filtro) y
`GET /api/entries/pending/count` → `PendingEntryCount { count }`.

## What Changes

- **Contador en la navegación**: en móvil, un distintivo negro con el número sobre el icono de la pestaña
  «Registros» (nombre accesible «Registros, 3 pendientes»); en escritorio, el chip «3 pendientes» («1 pendiente»)
  junto a «Registros» en el menú lateral, que lleva a «Pendientes». Sin pendientes, el distintivo desaparece y el chip
  dice «Al día».
- **Banda en Registros (móvil)**: arriba del listado de #17, «3 entradas pendientes» · «Les falta la explicación o las
  etiquetas» · «Completar» («1 entrada pendiente» · «Le falta…», como la tarjeta de #20), que lleva a «Pendientes».
  No sale sin pendientes ni en escritorio, donde el acceso es el chip.
- **Pantalla «Pendientes»** (`/pendientes`, sin pestaña propia; «Registros» queda marcada en el menú lateral):
  - Subtítulo «3 entradas por completar, las más antiguas primero» y las pendientes de cualquier clase, de la más
    antigua a la más reciente.
  - **Móvil**: «←» (Volver) a Registros, botón «Completarlas todas» y una tarjeta por entrada con su tipo, «jue 8 oct ·
    20:02», las dos frases, el distintivo «Falta la explicación», «Faltan las etiquetas» o «Faltan explicación y
    etiquetas» y el botón «Completar». Sin barra inferior ni botón «Añadir», como la mesa.
  - **Escritorio**: «← Registros», «Completarlas todas» a la derecha del título y una tabla Fecha · Tipo · Lo que dije ·
    Cómo se dice · Le falta («Explicación», «Etiquetas» o «Explicación y etiquetas») · «Completar».
- **Completar**: «Completarlas todas» abre el flujo «Completar pendientes» de #20 con todas («1 de N», barra, explicación
  y etiquetas, «Saltar», «Guardar y siguiente», «Guardar y terminar»), en pantalla completa en móvil y en un diálogo
  sobre la tabla en escritorio; cada entrada indica de qué clase es («Clase con Sarah · mar 13 oct · 18:35»).
  «Completar» abre el mismo formulario solo para esa entrada. Cerrar vuelve a «Pendientes»; al terminar sin ninguna
  pendiente sale «Todo al día».
- **Al completar una**: desaparece de la lista, el contador y la banda bajan y sale el aviso «Entrada completada».
  «Saltar» la deja pendiente. Si falla el guardado, la entrada sigue y se reintenta sin perder lo escrito (#20).
- **Estados**: «Todo al día» / «Todas tus entradas tienen explicación y etiquetas.» (con «Volver a Registros» en
  móvil); error «No se han podido cargar tus pendientes.» con «Reintentar»; carga con esqueletos de la forma de las
  tarjetas y filas dibujadas.
- **Al día con el resto de la app**: completar o dejar pendiente una entrada desde cualquier sitio («Editar entrada»,
  el resumen de una clase, el detalle de #61) actualiza el contador, la banda y la lista.
- El criterio «pendiente» del listado (`pending`) queda como un criterio más de `EntryListCriteria` para #55.
- Contrato sincronizado (`npm run api:sync`) y handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas`,
  `6-entradas-clase-activa`, `24-asignar-clase-entrada` y `17-ver-entradas-tabla`): contador de pendientes,
  banda, pantalla «Pendientes» y completar desde ella. La capacidad llega con changes aún sin archivar; este change
  solo añade requisitos (`ADDED`). El flujo «Completar pendientes» del resumen de clase (`class-sessions`, #20) no
  cambia de comportamiento: solo se mueve a `features/entries` para compartirlo.

## Impact

- **Código**: `src/features/entries/` (API, hooks de recuento y de pendientes, textos, distintivo, chip, banda,
  página «Pendientes», tarjeta, tabla, estados y el flujo «Completar pendientes» movido desde `class-sessions`),
  `src/features/class-sessions/` (usa el flujo desde `@/features/entries` y exporta `PendingEntryStamp`),
  `src/shared/ui` (`ToastOptions.icon`), `src/app/router.tsx` (ruta `/pendientes` y la banda en el hueco `banner`
  de #17), `src/app/layout` (indicador de «Registros», «Registros» activa en `/pendientes`, barra inferior y botón
  «Añadir» ocultos en `/pendientes` en móvil) y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `GET /api/entries` con `pending` y `GET /api/entries/pending/count`, tal como los define
  reinalx/mic-lessoner#40. La edición sigue con `PATCH /api/entries/{id}` (#12).
- **Dependencias**: se apila sobre la rama de [reinalx/spa-lessoner#17](https://github.com/reinalx/spa-lessoner/issues/17)
  (página «Registros», `listEntries`, `EntryListCriteria`, hueco `banner`, `LoadFailure`, «Registros» activa fuera de
  `/`), aún sin aprobar. Para sincronizar el contrato necesita el primer commit de la rama de reinalx/mic-lessoner#40;
  mientras, se trabaja con MSW.
- **Backlog**: #55 (reinalx/spa-lessoner#18) reutiliza el criterio `pending`; #61 (reinalx/spa-lessoner#20) y #41
  (reinalx/spa-lessoner#14) invalidan `['entries']`, así que el contador les sigue sin cambios; #29
  (reinalx/spa-lessoner#10) da el tipo «Mejora» (hasta entonces todas se pintan como «Error», `entryKind`).

## Fuera de alcance

- Completar automáticamente; recordatorios o notificaciones de pendientes.
- Marcar una entrada como «no necesita más»: solo sale de pendientes al completarla.
- Pestaña propia para «Pendientes» y banda en el escritorio (no están en el diseño).
- Filtrar Registros por pendientes: #55 (reinalx/spa-lessoner#18).
- Cambios en la tarjeta «N entradas pendientes» del resumen de clase o en su flujo (#20).
- El tipo «Mejora»: #29 (reinalx/spa-lessoner#10).
