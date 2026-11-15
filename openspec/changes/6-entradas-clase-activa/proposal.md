## Why

La historia [reinalx/mic-lessoner#16](https://github.com/reinalx/mic-lessoner/issues/16) pide ver dentro de la clase en
curso lo que se va apuntando y añadir entradas sin salir de ella, con el acceso siempre a mano, la entrada nueva al
instante en la lista y todo lo apuntado durante la clase guardado en ella, desde cualquier pantalla. Esta subtarea,
[reinalx/spa-lessoner#6](https://github.com/reinalx/spa-lessoner/issues/6), lo lleva a la SPA siguiendo el diseño
aprobado en [reinalx/mic-lessoner#17](https://github.com/reinalx/mic-lessoner/issues/17):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página **#16 Registrar entradas en la
clase en curso** (mesas `H16-*`), con las decisiones del campo «Clase» de
[reinalx/mic-lessoner#76](https://github.com/reinalx/mic-lessoner/issues/76) para cuando hay una clase en curso.

Consume el contrato de la `[BE]` [reinalx/mic-lessoner#18](https://github.com/reinalx/mic-lessoner/issues/18) (change
`18-entradas-clase-activa`) y construye sobre las `[FE]` [reinalx/spa-lessoner#5](https://github.com/reinalx/spa-lessoner/issues/5)
(change `5-iniciar-sesion-clase`), [reinalx/spa-lessoner#9](https://github.com/reinalx/spa-lessoner/issues/9) (change
`9-registro-rapido`) y [reinalx/spa-lessoner#11](https://github.com/reinalx/spa-lessoner/issues/11) (change
`11-anadir-y-refrescar`), sin cambiar sus contratos.

## What Changes

- **Pantalla de la clase en curso** en `/clases/en-curso`, que sustituye a la provisional «Muy pronto» de #5. Se llega
  con «Ver clase» y la navegación marca «Clases». En esta pantalla no se ve el indicador «Clase en curso».
  - Cabecera: «←» para volver a donde se estaba; el título (o el nombre por defecto); «En curso · HH:MM», que avanza
    cada minuto; «Empezó a las 18:00», y la nota en una línea.
  - Menú ⋮ con «Editar título y nota», que abre la hoja «Título y nota» de #5, y «Cerrar sesión».
  - Hueco preparado para «Finalizar», que pinta reinalx/spa-lessoner#7 con la confirmación de #19.
  - Contadores grandes de errores (naranja) y mejoras (azul), en singular cuando toca: bajo la cabecera en móvil y a la
    derecha del título en escritorio.
  - Entradas de la clase, la más reciente arriba: tarjetas de entrada del sistema base en móvil y tabla («Hora», «Tipo»,
    «Lo que dije», «Cómo se dice», «Etiquetas») en escritorio, con «Pendiente» en las que no tienen explicación.
  - Estado vacío «Aún no has apuntado nada», esqueleto de carga y error de carga con «Reintentar».
- **Añadir sin salir de la clase:**
  - en móvil, con el botón flotante «Añadir» de #9;
  - en escritorio, con un formulario fijo encima de la tabla («Lo que dije», «Cómo se dice», «Guardar» con Enter) que
    reutiliza la lógica de captura de #9 (`useEntryCapture`).

  Al guardar, la entrada aparece al instante arriba de la lista, resaltada unos segundos, y los contadores suben.
- **Refresco con el mecanismo de reinalx/spa-lessoner#11** (change `11-anadir-y-refrescar`): la consulta de la clase en
  curso (`['class-sessions', 'active']`, de #5) y la de sus entradas y contadores declaran
  `meta: { dependsOn: ['entries'] }`, así que `invalidateDependentQueries` las vuelve a pedir al guardar desde
  cualquier sitio. Encima, `onSaved(entry)` inserta la entrada en la caché para que se vea al instante, como #11 deja a
  esta historia.
- **Desde cualquier pantalla**, con una clase en curso, la hoja «Nueva entrada» de #9 enseña el campo «Clase» fijo,
  con «En curso» y un candado, y dice al guardar «Guardada en la clase. Ya puedes apuntar la siguiente.». La clase la
  asigna el servidor (#18): la SPA no la envía.
- **Contadores en el indicador** de #5: «Clase en curso · 00:42» con «4 errores · 1 mejora» debajo.
- **Mientras no exista el tipo de entrada** (#29, reinalx/spa-lessoner#10): toda entrada se muestra como «Error», el
  contador de errores es el total y el de mejoras marca «0 mejoras». Un único punto (`entryKind`) decide el tipo, para
  que #10 lo cambie.
- Contrato sincronizado (`npm run api:sync`) con `GET /api/class-sessions/{id}/entries` y `Entry.classSessionId`, y
  sus handlers de MSW.
- `shared/ui` gana `useMediaQuery` y el icono `back`; `shared/test`, un `matchMedia` que distingue móvil y escritorio.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `class-sessions` (de `5-iniciar-sesion-clase`): pantalla de la clase en curso y contadores del indicador.
- `entries` (de `9-registro-rapido`): campo «Clase» fijo y aviso de guardado con una clase en curso, tarjeta y tabla de
  entradas y formulario fijo de escritorio.

Las dos capacidades llegan con changes aún sin archivar (#5 y #9); este change solo añade requisitos (`ADDED`).

## Impact

- **Código**: `src/features/class-sessions/` (página, cabecera, contadores, lista, hooks de entradas de la clase),
  `src/features/entries/` (`EntryCard`, `EntryTable`, `InlineEntryForm`, campo «Clase», `entryKind`, marcador de la
  corrección y opciones nuevas de `useEntryCapture`, `NewEntrySheet` y `AddEntryButton`), `src/app` (ruta, composición
  del acceso para añadir, `AppLayout` sin barra superior en esta ruta y «Clases» marcada en sus subrutas),
  `src/shared/ui`, `src/shared/test` y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `GET /api/class-sessions/{id}/entries` y el campo `classSessionId` de `Entry`, tal como los define
  reinalx/mic-lessoner#18; además, los endpoints de #5 y #9 sin cambios.
- **Tests**: los que montan el layout con una clase en curso necesitan el handler de las entradas de la clase; los
  mocks tipados de `Entry` de #9 ganan `classSessionId`.
- **Dependencias**: se apila sobre una rama que tenga #5, #9 y #11 (sin mergear). Si se implementa antes que #11, crea
  `src/shared/api/dependentQueries.ts` tal como lo define `11-anadir-y-refrescar`, y #11 lo reutiliza. El contrato se
  sincroniza desde la rama de reinalx/mic-lessoner#18 y, mientras el backend no esté, se trabaja contra MSW.

## Fuera de alcance

- Elegir, cambiar o quitar la clase de una entrada sin clase en curso, el selector «¿De qué clase es?» y «Apuntada
  después»: [#75](https://github.com/reinalx/mic-lessoner/issues/75). Aquí el campo «Clase» solo aparece, fijo, con una
  clase en curso.
- Finalizar la clase, su confirmación y el resumen: [#19](https://github.com/reinalx/mic-lessoner/issues/19)
  (reinalx/spa-lessoner#7). Aquí solo queda el hueco del botón «Finalizar».
- Listado y detalle de clases pasadas: [#22](https://github.com/reinalx/mic-lessoner/issues/22) (reinalx/spa-lessoner#8).
- Elegir el tipo de entrada y el distintivo de mejora real: [#29](https://github.com/reinalx/mic-lessoner/issues/29)
  (reinalx/spa-lessoner#10). Etiquetas en las tarjetas, la tabla y el formulario:
  [#45](https://github.com/reinalx/mic-lessoner/issues/45).
- Editar o completar una entrada desde la lista: [#35](https://github.com/reinalx/mic-lessoner/issues/35)
  (reinalx/spa-lessoner#12).
- El atajo N y refrescar otras vistas al guardar: [#32](https://github.com/reinalx/mic-lessoner/issues/32)
  (reinalx/spa-lessoner#11).
