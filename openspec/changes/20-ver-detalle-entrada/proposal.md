## Why

La historia [reinalx/mic-lessoner#61](https://github.com/reinalx/mic-lessoner/issues/61) pide ver una entrada completa,
con su explicación entera, para entender bien por qué uno se equivocó, y poder desde ahí ir a su clase, editarla o
eliminarla. Hoy, al tocar una entrada en «Registros», la URL pasa a `/entradas/<id>` (reinalx/spa-lessoner#17) pero no
se ve nada. Esta subtarea, [reinalx/spa-lessoner#20](https://github.com/reinalx/spa-lessoner/issues/20), pinta ese
detalle.

Sigue al pie de la letra la propuesta funcional acordada (v2, `<!-- functional-brief: 61 -->`) y el diseño aprobado en
[reinalx/mic-lessoner#62](https://github.com/reinalx/mic-lessoner/issues/62):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h61), página
**#61 Detalle de una entrada** (mesas `H61-Detalle-movil` con sus estados `lectura`, `editando`, `descartar`,
`guardado`, `pendiente`, `vacio` y `errorGuardar`, y las derivadas `H61-Editando-movil`, `H61-Descartar-movil`,
`H61-Guardado-movil`, `H61-Pendiente-movil`, `H61-Vacio-movil` y `H61-ErrorGuardar-movil`; `H61-Panel-escritorio` con
`lectura`, `editando`, `descartar` y `guardado`, y `H61-Editando-escritorio`), con las decisiones de
`<!-- design: 62 -->`.

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#63](https://github.com/reinalx/mic-lessoner/issues/63)
(change `63-ver-detalle-entrada`): `GET /api/entries/{id}` (`getEntry`) →
`EntryDetail { entry: Entry, classSession: ClassSession | null }`, con `404 ENTRY_NOT_FOUND`. Para guardar usa sin
cambios `PATCH /api/entries/{id}` (`editEntry`, #37/#12).

## What Changes

- **Forma**: en móvil (< 900 px), hoja inferior alta sobre «Registros» con velo oscuro y asa, a 48 px del borde
  superior, que se cierra con ✕ o deslizándola hacia abajo. En escritorio (≥ 900 px), panel derecho de 440 px sin velo:
  la tabla sigue visible y usable, la fila abierta se resalta en amarillo claro, un clic en otra fila cambia el panel a
  esa entrada y `Esc` lo cierra.
- **Lectura**, de arriba abajo: distintivo de tipo y fecha («Hoy · 18:20»); bloques con título en negrita y
  mayúsculas «Lo que dije» (tachado si es un error), «Cómo se dice» o «Cómo sonaría más natural» (con el cambio
  resaltado en amarillo), «Explicación» completa, sin cortar, y «Etiquetas»; tarjeta «Clase» con el nombre de la clase
  e «Ir a la clase», o «Sin clase». Pie fijo con «Editar entrada» (en escritorio, con el atajo `E`).
- **Pendientes**: sin explicación, «Sin explicación todavía»; sin etiquetas, «Sin etiquetas todavía» (avisos
  amarillos).
- **Navegar**: ‹ › en la cabecera (y ← → en escritorio) pasan a la entrada anterior o siguiente en el orden de la lista
  visible de «Registros»; en los extremos la flecha se desactiva; no se ven mientras se edita.
- **Editar**: «Editar entrada» convierte el detalle en el formulario «Editar entrada» en el mismo sitio: «Lo que
  dije», «Cómo se dice»/«Cómo sonaría más natural», «Explicación (opcional)» y las etiquetas como chips que se marcan
  y desmarcan. Pie «Cancelar» (`Esc`) y «Guardar cambios» (`Ctrl+Enter`); `Enter` solo hace salto de línea en la
  explicación. Al guardar vuelve a lectura con el aviso verde «Cambios guardados», y la entrada se actualiza en
  «Registros», su clase, pendientes y métricas sin recargar.
- **Cambios sin guardar**: Cancelar, ✕, `Esc`, deslizar la hoja, volver atrás o cambiar de entrada con cambios
  abren «¿Descartar los cambios?» con «Seguir editando» y «Descartar» (rojo). Sin cambios, se sale sin preguntar.
- **Errores**: campo obligatorio vacío → no se guarda y el campo se marca en rojo con «Escribe lo que dijiste» o
  «Escribe la forma correcta»; fallo al guardar → «No se han podido guardar los cambios.» con «Reintentar», sin perder
  nada; fallo al cargar → «No se ha podido cargar la entrada» con «Reintentar»; si la entrada ya no existe, el detalle
  se cierra.
- **Tipo y eliminar** (PR 2, ver Impact): el selector Error/Mejora en la edición y «Eliminar entrada» («Eliminar» en
  escritorio) del pie, con el comportamiento de #29 y #41.
- Contrato sincronizado (`npm run api:sync`) con `getEntry` y sus handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas`,
  `24-asignar-clase-entrada` y `17-ver-entradas-tabla`): el detalle de una entrada en `/entradas/<id>`. La capacidad
  llega con changes aún sin archivar; este change solo añade requisitos (`ADDED`) y no cambia la hoja «Editar entrada»
  del menú ⋮ (#12).

## Impact

- **Código**: `src/features/entries/` (API y hook del detalle, hoja móvil, panel de escritorio, lectura, edición en el
  sitio, diálogo de descarte, avisos, atajos y navegación), `src/features/entries/pages/EntriesPage.tsx` y
  `EntryLogTable` de #17 (contexto del `Outlet` y fila seleccionada), `src/features/class-sessions/` (tarjeta «Clase»
  como hueco, como `classSessionFieldSlot`), `src/shared/ui/` (gesto de deslizar para cerrar), `src/app/router.tsx`
  (la ruta hija `entradas/:id`) y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `GET /api/entries/{id}` de reinalx/mic-lessoner#63; `PATCH /api/entries/{id}` sin cambios.
- **Dependencias y PRs**:
  - PR 1 (lectura, navegación, edición sin tipo, descarte, avisos y estados) va apilada sobre la rama de
    reinalx/spa-lessoner#17 (`17-ver-entradas-tabla`), que deja la ruta `/entradas/:id` y el listado. Para sincronizar
    el contrato necesita la rama de reinalx/mic-lessoner#63 con su primer commit; mientras, se desarrolla contra MSW.
  - PR 2 (selector Error/Mejora y «Eliminar entrada») va encima de la PR 1 y necesita lo que aportan
    [reinalx/spa-lessoner#10](https://github.com/reinalx/spa-lessoner/issues/10) (#29: el tipo en `Entry` y en la
    edición) y [reinalx/spa-lessoner#14](https://github.com/reinalx/spa-lessoner/issues/14) (#41: eliminar con
    «Entrada eliminada · Deshacer»), hoy sin especificar. Solo la PR 2 lleva `Closes #20`.
- **Backlog**: #55 y #58 cambian la lista visible (filtros y búsqueda); la navegación ‹ › la sigue sin cambios porque
  lee la misma lista que pinta «Registros».

## Fuera de alcance

- Cambiar la clase de la entrada: [#75](https://github.com/reinalx/mic-lessoner/issues/75). La edición del detalle no
  tiene campo de clase, como en el diseño.
- Crear etiquetas nuevas: catálogo de [#45](https://github.com/reinalx/mic-lessoner/issues/45).
- El tipo de las entradas y elegirlo al registrar: [#29](https://github.com/reinalx/mic-lessoner/issues/29). Hasta que
  exista, toda entrada se pinta como «Error» (`entryKind`), igual que en #17.
- Eliminar desde el menú ⋮ de «Registros» y `Supr`: [#41](https://github.com/reinalx/mic-lessoner/issues/41).
- La hoja «Editar entrada» del menú ⋮ (#12) no cambia.
