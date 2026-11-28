## Why

La historia [reinalx/mic-lessoner#19](https://github.com/reinalx/mic-lessoner/issues/19) pide finalizar la clase al
acabarla, con confirmación, y ver un resumen: duración, errores y mejoras, entradas pendientes y etiquetas más
repetidas, con acceso directo a completar las pendientes. Una clase sin entradas es válida y cuenta como una clase sin
errores. Esta subtarea, [reinalx/spa-lessoner#7](https://github.com/reinalx/spa-lessoner/issues/7), lo lleva a la SPA
siguiendo el diseño aprobado en [reinalx/mic-lessoner#20](https://github.com/reinalx/mic-lessoner/issues/20):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página **#19 Finalizar una clase y ver
su resumen** (mesas `H19-*`), con las decisiones de `<!-- design: 20 -->` y las de
[#14](https://github.com/reinalx/mic-lessoner/issues/14) y [#17](https://github.com/reinalx/mic-lessoner/issues/17).

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#21](https://github.com/reinalx/mic-lessoner/issues/21)
(change `21-finalizar-sesion-clase`) y el de las entradas de una clase de
[reinalx/mic-lessoner#18](https://github.com/reinalx/mic-lessoner/issues/18). Construye sobre las `[FE]` aprobadas
[#5](https://github.com/reinalx/spa-lessoner/issues/5), [#6](https://github.com/reinalx/spa-lessoner/issues/6),
[#11](https://github.com/reinalx/spa-lessoner/issues/11), [#12](https://github.com/reinalx/spa-lessoner/issues/12) y
[#15](https://github.com/reinalx/spa-lessoner/issues/15), sin cambiar sus contratos.

## What Changes

- **Finalizar con confirmación**: botón secundario «Finalizar» en el hueco que deja #6 en la cabecera de la clase en
  curso y en el aviso «¿Sigues en clase?» de #5. Los dos abren el diálogo «¿Finalizar la clase?» con «Seguir en clase»
  y «Finalizar»:
  - texto con lo apuntado y lo pendiente («Has apuntado 6 entradas; 2 están pendientes de completar. Podrás
    completarlas después.»);
  - en una clase que se quedó abierta, la duración que tendrá («Empezó a las 15:10 y has apuntado 3 entradas.
    Terminará ahora, a las 18:30, así que durará 3 h 20 min.»);
  - «Finalizando…» mientras espera, y sin conexión «Sin conexión. La clase sigue en curso; vuelve a intentarlo.» con
    «Reintentar».
- **Después de finalizar**: la app abre el resumen de esa clase y avisa «Clase finalizada a las HH:MM». La hora la
  pone el servidor. Si la clase ya estaba finalizada (otro dispositivo), abre igualmente su resumen.
- **Pantalla de una clase** en `/clases/:id`, el resumen arriba y sus entradas debajo, reutilizable por el detalle de
  una clase pasada de [#22](https://github.com/reinalx/mic-lessoner/issues/22) (reinalx/spa-lessoner#8) sin el aviso:
  - cabecera con «Volver», título, nota y franja con la duración («mar 13 oct · 18:00–19:05 · 1 h 05 min»), y el menú ⋮
    con «Editar título y nota» (la hoja de #5);
  - contadores de errores y mejoras de #6;
  - «Etiquetas más repetidas»: las 3 primeras, con su número y una barra del color de la etiqueta;
  - tarjeta «N entradas pendientes» con «Completarlas ahora», o «Todo completado: no queda ninguna pendiente.» cuando
    se completan;
  - «Entradas · N» con las tarjetas (móvil) o la tabla (escritorio) de #6, con la edición de #12 y las etiquetas de #15;
  - una clase sin entradas: «Clase sin errores» y «No apuntaste nada en esta clase. Cuenta como una clase sin errores en
    tus métricas.»;
  - carga, error con «Reintentar» y clase inexistente.
- **Completar pendientes**: a pantalla completa en móvil y en un diálogo en escritorio, una entrada tras otra (de la
  más antigua a la más reciente) con «1 de N», barra de progreso, la frase en solo lectura, «Explicación» y «Etiquetas»,
  «Saltar» y «Guardar y siguiente» («Guardar y terminar» en la última). Reutiliza `useEntryEditor` y `ExplanationField`
  de #12 y `TagPicker` de #15.
- Contrato sincronizado (`npm run api:sync`) con `POST /api/class-sessions/{id}/finish` y
  `GET /api/class-sessions/{id}/summary`, y sus handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `class-sessions` (de `5-iniciar-sesion-clase` y `6-entradas-clase-activa`): finalizar la clase, pantalla de una clase
  con su resumen y completar sus pendientes. La capacidad llega con changes aún sin archivar; este change solo añade
  requisitos (`ADDED`).

## Impact

- **Código**: `src/features/class-sessions/` (API, modelo, hooks, diálogo de finalizar, pantalla de una clase,
  resumen y «Completar pendientes»), `src/features/entries/` (se exporta la cabecera de frases de `EntryCard` para
  mostrarla en solo lectura), `src/shared/ui` (`Sheet` a pantalla completa en móvil), `src/app` (ruta `clases/:id`) y
  `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `POST /api/class-sessions/{id}/finish` y `GET /api/class-sessions/{id}/summary` tal como los define
  reinalx/mic-lessoner#21; `GET /api/class-sessions/{id}/entries` de #18 y `PATCH /api/entries/{id}` de #37/#47, sin
  cambios.
- **Dependencias**: se apila sobre una rama que tenga #5, #6, #11, #12 y #15 (el último del stack es #15, sobre #12). El
  contrato se sincroniza desde la rama de reinalx/mic-lessoner#21 y, mientras el backend no esté, se trabaja contra MSW.
- **Otras historias**: reinalx/spa-lessoner#8 enlaza su listado a `/clases/:id` y reutiliza la pantalla tal cual.

## Fuera de alcance

- «Finalizarla y empezar otra»: ya está en #5 con `finishActive`.
- Listado de clases pasadas y navegar desde él al detalle: [#22](https://github.com/reinalx/mic-lessoner/issues/22)
  (reinalx/spa-lessoner#8).
- El formulario completo de edición y sus preguntas abiertas: [#35](https://github.com/reinalx/mic-lessoner/issues/35)
  (#36, reinalx/spa-lessoner#12). «Completar pendientes» usa sus piezas tal como queden.
- El tipo de entrada: hasta [#29](https://github.com/reinalx/mic-lessoner/issues/29) (reinalx/spa-lessoner#10) todo se
  ve como «Error» y «0 mejoras», como en #6.
- Métricas de clases sin errores.
