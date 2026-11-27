## Why

La historia [reinalx/mic-lessoner#22](https://github.com/reinalx/mic-lessoner/issues/22) pide consultar las clases
anteriores, de la más reciente a la más antigua, con su fecha, su duración y su número de errores y mejoras; abrir
cada una con todas sus entradas; editar su título y su nota, y que en el móvil la lista se lea sin desplazamiento
horizontal. Hoy la pestaña «Clases» es una página provisional («Muy pronto»). Esta subtarea,
[reinalx/spa-lessoner#8](https://github.com/reinalx/spa-lessoner/issues/8), la construye siguiendo el diseño aprobado
en [reinalx/mic-lessoner#23](https://github.com/reinalx/mic-lessoner/issues/23):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página **#22 Consultar mis clases
anteriores** (mesas `H22-*`), con las decisiones de `<!-- design: 23 -->`.

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#24](https://github.com/reinalx/mic-lessoner/issues/24)
(change `24-listado-clases`): `GET /api/class-sessions` con `timeZone`, `page` y `size`, que responde `ClassSessionPage
{ items: ClassSessionOverview[], months: ClassSessionMonth[], page, size, totalElements, totalPages }`. El detalle y la
edición reutilizan la pantalla de una clase de [reinalx/spa-lessoner#7](https://github.com/reinalx/spa-lessoner/issues/7)
y la hoja «Título y nota» de [reinalx/spa-lessoner#5](https://github.com/reinalx/spa-lessoner/issues/5), sin
cambiarlas.

## What Changes

- **Pestaña «Clases»** (`/clases`), bajo la banda «Empezar clase» o «Clase en curso» de #5, que ya pinta el layout:
  - solo las clases finalizadas (el servidor no devuelve la clase en curso), de la más reciente a la más antigua;
  - agrupadas por mes con cabeceras «Octubre 2026 · 4 clases», con el total del mes que da el servidor;
  - se cargan por páginas al llegar al final de la lista.
- **Tarjeta en móvil**, entera un enlace al detalle, con chevron y sin desplazamiento horizontal a 390 px:
  - el título o el nombre por defecto («Clase del jue 8 oct»);
  - la fecha, la hora de inicio y la duración («jue 8 oct · 18:00 · 1 h 05 min»);
  - los distintivos que tengan algo que contar: «N errores» si hay alguno, «N mejoras» si hay alguna, «Sin errores»
    si la clase no tiene ninguna entrada y «N pendientes» si quedan; nunca etiquetas.
- **Tabla en escritorio** (desde 900 px) con Fecha, Clase, Duración, Errores, Mejoras y Pendientes, y una fila por mes
  intercalada. El título enlaza al detalle; una clase sin entradas lleva «Sin errores» en la columna Pendientes.
- **Estados**: cargando (esqueleto de tarjetas), vacío («Aún no tienes clases», con la banda «Empezar clase» encima),
  error («No se han podido cargar tus clases.» y «Reintentar») y fallo al cargar más, sin perder lo ya cargado.
- **Detalle**: cada clase abre `/clases/<id>`, la pantalla de #7 en su estado «pasada» (sin aviso), cuyo «←» vuelve
  al listado y cuyo menú ⋮ abre «Editar título y nota» (hoja en móvil, diálogo en escritorio). El listado se
  actualiza al volver: la hoja de #5 invalida `['class-sessions']`.
- **Refresco**: el listado declara `meta: { dependsOn: ['entries'] }` (#11), así que se vuelve a pedir al guardar o
  completar entradas; y cuelga de `['class-sessions']`, así que también al finalizar una clase (#7) o editar su
  título.
- Contrato sincronizado (`npm run api:sync`) con `GET /api/class-sessions` y sus handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `class-sessions` (de `5-iniciar-sesion-clase`, `6-entradas-clase-activa` y `7-finalizar-sesion-clase`): listado de
  clases finalizadas en la pestaña «Clases» y acceso desde él al detalle. La capacidad llega con changes aún sin
  archivar; este change solo añade requisitos (`ADDED`).

## Impact

- **Código**: `src/features/class-sessions/` (API, modelo de agrupación y distintivos, hook de páginas, tarjeta,
  tabla, página del listado), `src/shared/ui` (icono `chevronRight` y `useOnVisible` para cargar al llegar al final),
  `src/app/router.tsx` (la ruta `clases` deja `PlaceholderPage`) y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `GET /api/class-sessions` tal como lo define reinalx/mic-lessoner#24. El detalle sigue con
  `GET /api/class-sessions/{id}/summary` (#21) y `GET /api/class-sessions/{id}/entries` (#18), y la edición con
  `PATCH /api/class-sessions/{id}` (#15), sin cambios.
- **Dependencias**: se apila sobre la rama de reinalx/spa-lessoner#7 (que va encima de #5, #6, #11, #12 y #15): usa
  `classSessionPath`, `ClassSessionPage`, `ClassHeader`, `formatDuration`, `displayTitle`, `countLabel`,
  `useMediaQuery` y `dependsOn`. El contrato se sincroniza desde la rama de reinalx/mic-lessoner#24 y, mientras el
  backend no esté, se trabaja contra MSW.
- **Otras historias**: el selector «¿De qué clase es?» de #75 (reinalx/spa-lessoner#24) puede reutilizar
  `listClassSessions`, `groupByMonth` y el formato de mes que deja este change.

## Fuera de alcance

- La pantalla de una clase, su resumen y «Completar pendientes»: reinalx/spa-lessoner#7. Aquí solo se navega a ella.
- La hoja «Título y nota» y `PATCH /api/class-sessions/{id}`: #5 y #15.
- Buscar o filtrar clases, y conservar la posición de desplazamiento al volver del detalle (ver design.md, Risks).
- Etiquetas en el listado: el diseño las deja para el detalle.
- El tipo de entrada: hasta reinalx/spa-lessoner#10 todo cuenta como error y «N mejoras» no sale nunca, como en #6.
