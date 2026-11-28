## Why

La historia [reinalx/mic-lessoner#75](https://github.com/reinalx/mic-lessoner/issues/75) pide indicar a qué clase
corresponde cada entrada, para tener agrupado lo que se trabajó en cada clase aunque se apunte más tarde. Esta
subtarea, [reinalx/spa-lessoner#24](https://github.com/reinalx/spa-lessoner/issues/24), lo lleva a la SPA siguiendo el
diseño aprobado en [reinalx/mic-lessoner#76](https://github.com/reinalx/mic-lessoner/issues/76):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página **#75 Asignar una entrada a una
clase** (mesas `H75-*`), con sus decisiones en el comentario `<!-- design: 76 -->`.

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#77](https://github.com/reinalx/mic-lessoner/issues/77)
(change `77-asignar-clase-entrada`) y construye sobre las `[FE]` de #9, #6, #11, #12 y #7, sin cambiar sus contratos.

Criterios de aceptación actualizados con el diseño: con una clase en curso, la entrada va a ella y su clase no se puede
cambiar hasta que termine; una entrada asignada a una clase pasada conserva la fecha y hora en que se apunta y aparece
marcada como apuntada después.

## What Changes

- **Campo «Clase»** arriba de los formularios «Nueva entrada» y «Editar entrada»:
  - con una clase en curso, fijo: la clase, «En curso» y un candado, sin «Cambiar», y debajo «Mientras la clase esté en
    curso, lo que apuntes se guarda en ella.» (al editar: «Podrás cambiar la clase de esta entrada cuando termine la
    que está en curso.»);
  - sin clase en curso, propone «Sin clase» (o, al editar, la clase de la entrada) y «Cambiar» abre «¿De qué clase
    es?»: «Sin clase», las clases recientes agrupadas por mes, con su fecha y franja, y «Ver clases anteriores». En
    móvil ocupa la hoja; en escritorio es un desplegable. Una sola elección: al elegir, se cierra y vuelve al
    formulario.
- **Aviso de fecha** al elegir una clase pasada: «Se apuntará hoy a las 21:15, después de que terminara la clase.
  Aparecerá marcada así en ella.». Al editar, si la entrada queda después del fin de la clase de destino: «Conserva su
  fecha, mar 13 oct a las 18:14, posterior a esa clase. Aparecerá como apuntada después.». La fecha no se edita.
- **«Apuntada después»**: en la lista de una clase, la entrada cuya fecha es posterior al fin de la clase lleva el
  distintivo gris «Apuntada después» junto a su fecha y hora. Lo calcula la SPA (design.md §5).
- **Cambiar de clase** desde «Editar entrada»: al guardar se abre la clase de destino con el aviso «Movida a «Clase del
  jue 8 oct»» y «Deshacer». La entrada deja de aparecer en la clase anterior. Quitar la clase deja al usuario donde
  estaba, con «Quitada de «…»» y «Deshacer».
- **Respuestas del servidor**: si mientras tanto ha empezado una clase (`409 CLASS_SESSION_ALREADY_ACTIVE`), el campo
  pasa a fijo con la clase en curso y lo escrito se conserva; si la clase elegida ya no existe
  (`404 CLASS_SESSION_NOT_FOUND`), se pide elegir otra.
- **Refresco** con el mecanismo de reinalx/spa-lessoner#11: tras registrar, mover o deshacer,
  `invalidateDependentQueries(queryClient, 'entries')` refresca las listas, contadores y resúmenes de la clase anterior
  y de la nueva. No hay otro mecanismo.
- Contrato sincronizado (`npm run api:sync`) desde la rama de reinalx/mic-lessoner#77, con sus handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `6-entradas-clase-activa` y `12-editar-entrada`): campo «Clase» con selector al
  registrar y al editar, aviso de fecha, clase en el reintento y en el borrador, y respuestas `409`/`404` de la clase.
- `class-sessions` (de `5-iniciar-sesion-clase`, `6-entradas-clase-activa` y `7-finalizar-sesion-clase`): selector de
  clases, «Apuntada después» en las entradas de una clase y «Movida a…» con «Deshacer».

Las dos capacidades llegan con changes aún sin archivar; este change solo añade requisitos (`ADDED`) y se archiva
después de ellos.

## Impact

- **Código**: `src/features/entries/` (borrador, petición, fallos, `useEntryCapture`, `useEntryEditor`, formularios,
  hojas, tarjeta y tabla), `src/features/class-sessions/` (campo y selector, consulta paginada si no la trae #8,
  «apuntada después», aviso «Movida a…»), `src/app` (composición del campo en la hoja global) y `src/shared/ui`
  (`Popover` y el tono `neutral` de `Badge`).
- **API**: `RegisterEntryRequest.classSession` y `EditEntryRequest.classSession` (`{ id: uuid | null }`) y las
  respuestas `409 CLASS_SESSION_ALREADY_ACTIVE` y `404 CLASS_SESSION_NOT_FOUND` de `POST /api/entries` y
  `PATCH /api/entries/{id}`, tal como los define reinalx/mic-lessoner#77. El listado de clases es el
  `GET /api/class-sessions` paginado de [reinalx/mic-lessoner#24](https://github.com/reinalx/mic-lessoner/issues/24).
- **Dependencias**: se apila sobre la rama de #7 (que va encima de #12, #6, #11, #9 y #5). Depende además del contrato
  del listado de clases de #24 y, si ya está, de su consulta en reinalx/spa-lessoner#8 (design.md §2). Mientras los
  backends no estén, se trabaja contra MSW.

## Fuera de alcance

- Elegir o editar la fecha de una entrada: no se hace nunca (#12, #76). El alcance de la issue que hablaba de una «fecha
  por defecto de la sesión pasada» queda sustituido por lo decidido en #76.
- La pantalla «Clases» y su listado: [#22](https://github.com/reinalx/mic-lessoner/issues/22)
  (reinalx/spa-lessoner#8). Aquí solo se usa su consulta para el selector.
- El resto del formulario (tipo, etiquetas) y el formulario fijo de escritorio de la clase en curso, que mantiene «Se
  guarda en esta clase» (#16, #29, #45).
- Accesos a «Editar entrada» desde pantallas que aún no existen (tabla de registros, detalle de una entrada): cuando
  existan, pasarán el mismo campo (design.md §3).
