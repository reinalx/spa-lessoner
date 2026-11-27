## Why

La historia [reinalx/mic-lessoner#32](https://github.com/reinalx/mic-lessoner/issues/32) pide tener siempre a mano el
acceso para añadir una entrada, esté donde esté (registros, clases, métricas), abrir el formulario sin abandonar esa
pantalla y que, al guardar, lo que estoy viendo se ponga al día: la tabla si la entrada cumple los filtros activos, la
clase y las métricas. El formulario y el acceso ya los pone la `[FE]`
[reinalx/spa-lessoner#9](https://github.com/reinalx/spa-lessoner/issues/9) (change `9-registro-rapido`,
[propuesta](https://github.com/reinalx/spa-lessoner/issues/9#issuecomment-6164732701)), pero hoy guardar solo invalida
las consultas de la feature `entries`: la clase en curso, sus contadores y las métricas, que viven en otras features, se
quedarían viejas. Esta subtarea, [reinalx/spa-lessoner#11](https://github.com/reinalx/spa-lessoner/issues/11), cierra
ese hueco y garantiza el acceso en todas las pantallas.

- Criterio quitado: «Puedo indicar la fecha de la entrada…». La fecha es siempre la de cuando se apunta y no se edita
  (decisión de la épica #12; ver el
  [comentario de #32](https://github.com/reinalx/mic-lessoner/issues/32#issuecomment-6164789512)). Por eso esta
  historia no tiene trabajo de backend: la `[BE]` reinalx/mic-lessoner#34 queda sin alcance propio.
- Diseño: el de la historia, [reinalx/mic-lessoner#33](https://github.com/reinalx/mic-lessoner/issues/33), aún no está
  hecho. Este change se apoya en el sistema visual base de
  [reinalx/mic-lessoner#7](https://github.com/reinalx/mic-lessoner/issues/7),
  [Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD): mesas **«Escritorio · Layout»**
  («Nueva entrada» con el atajo **N** en el menú lateral) y **«Móvil · Inicio»** (botón flotante «Añadir» sobre la
  navegación inferior), y en los diseños aprobados de la épica #12:
  [#17](https://github.com/reinalx/mic-lessoner/issues/17#issuecomment-6157476165) (la entrada aparece al instante en la
  clase y los contadores suben) y [#76](https://github.com/reinalx/mic-lessoner/issues/76#issuecomment-6164217050) (con
  clase en curso, la entrada va a ella). Lo que #33 tiene que decidir queda en «Open Questions» de design.md, sin
  bloquear.

## What Changes

- **Refresco de lo que se ve al guardar.** Al guardar una entrada (`201` o `200`), la SPA marca como desactualizadas
  todas las consultas que muestran entradas o datos que salen de ellas, y vuelve a pedir al momento las de la pantalla
  visible, sin vaciarla ni mostrar el esqueleto de carga:
  - las de la feature `entries` (tabla, filtros, búsqueda, pendientes, detalle), porque su clave cuelga de
    `['entries']`;
  - las de otras features que lo declaran con `meta: { dependsOn: ['entries'] }`: la clase en curso, su banda y sus
    contadores (`class-sessions`) y las métricas (`metrics`).

  La tabla vuelve a pedirse con sus filtros activos, así que la entrada nueva aparece solo si los cumple.
- Nuevo `src/shared/api/dependentQueries.ts`: el tipo de `meta.dependsOn` (con TanStack Query tipado) e
  `invalidateDependentQueries(queryClient, 'entries')`, que lo usan `useEntryCapture` y lo podrán usar editar (#35),
  eliminar (#41) y cambiar de clase (#75).
- **Acceso en todas las pantallas principales.** Se fija como regla, con test, que toda ruta privada cuelga de
  `AppLayout`, así que muestra el acceso de #9 (botón flotante «Añadir» en móvil, «Nueva entrada» en el menú lateral).
  Abrir el formulario, guardar y cerrarlo no cambia la ruta ni sus parámetros de búsqueda (los filtros).
- **Atajo N** en escritorio, como en «Escritorio · Layout»: abre «Nueva entrada» si el foco no está en un campo de texto
  ni hay un diálogo o menú abierto, y el botón muestra la tecla. #9 lo dejó para esta historia.
- `src/features/README.md`: la regla para las features que muestren datos de las entradas.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries`: la crea `9-registro-rapido`, que aún no está archivada. Este change solo le añade requisitos (`ADDED`):
  acceso en todas las pantallas privadas sin perder la pantalla, atajo N y refresco de lo que se ve al guardar. No
  cambia ninguno de los de #9.

## Impact

- `src/shared/api/dependentQueries.ts` (nuevo, con test), `src/features/entries/` (`useEntryCapture`, `AddEntryButton`
  y un hook nuevo para el atajo), `src/app/router.test.tsx`, `src/app/layout/AppLayout.test.tsx` y
  `src/features/README.md`.
- Sin cambios de API: usa `POST /api/entries` de reinalx/mic-lessoner#28 a través de #9, sin `npm run api:sync`.
- **Dependencias entre PRs**: va apilada sobre `feat/9-registro-rapido` (o sobre `main` si #9 ya está mergeada), porque
  modifica `useEntryCapture` y `AddEntryButton`.
- **Coordinación**: las vistas que aún no existen tienen que seguir la regla para refrescarse: la banda y la tarjeta
  «Clase en curso» (reinalx/spa-lessoner#5, con la clave `['class-sessions', 'active']`, a la que #6 añadirá los
  contadores), la clase en curso (reinalx/spa-lessoner#6), su resumen y las clases pasadas (#7 y #8), y las métricas
  (#21, #22 y #23). Las de `entries` (#13, #17, #18, #19 y #20) la cumplen colgando
  de `['entries']`. Editar (reinalx/spa-lessoner#12) y eliminar (#14) deberían usar la misma invalidación.

## Fuera de alcance

- El formulario, su hoja o diálogo, el borrador y el botón «Añadir» / «Nueva entrada»: los pone
  reinalx/spa-lessoner#9.
- Elegir la fecha: se quitó de la historia. El backend fija `occurredAt`.
- El campo «Clase», la línea «Se guarda en…» y el aviso «Guardada en la clase…» de la hoja: #75
  (reinalx/spa-lessoner#24) y #16 (reinalx/spa-lessoner#6). Que la entrada vaya a la clase en curso lo decide el
  backend (reinalx/mic-lessoner#18).
- Las vistas que se refrescan (tabla, filtros, clase en curso, métricas): las construyen sus historias. Aquí solo se
  garantiza que se refresquen si siguen la regla.
- Resaltar la entrada recién guardada en la tabla, o avisar si no cumple los filtros: lo decide #33 (preguntas
  abiertas 1 y 2).
- Insertar la entrada en la caché sin volver a pedirla (actualización optimista): la clase en curso de #16 ya lo hace
  con `onSaved(entry)`; aquí siempre se vuelve a pedir al servidor.
