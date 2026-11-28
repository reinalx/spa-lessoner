## Why

La historia [reinalx/mic-lessoner#41](https://github.com/reinalx/mic-lessoner/issues/41) pide eliminar una entrada
registrada por error para que no ensucie el historial ni las métricas, sin confirmación y con «Deshacer» durante unos
segundos. Hoy la SPA no puede eliminar entradas. Esta subtarea,
[reinalx/spa-lessoner#14](https://github.com/reinalx/spa-lessoner/issues/14), lo construye.

Sigue al pie de la letra el diseño aprobado en [reinalx/mic-lessoner#42](https://github.com/reinalx/mic-lessoner/issues/42):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página
[**#41 Eliminar una entrada**](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h41) (mesas
`H41-Registros-movil`, `H41-Menu-movil`, `H41-Eliminada-movil`, `H41-ErrorEliminar-movil`, `H41-Editar-movil`,
`H41-Tabla-escritorio` y `H41-Eliminada-escritorio`), con las decisiones de `<!-- design: 42 -->`, la propuesta
funcional acordada (v2, `<!-- functional-brief: 41 -->`) y los menús definitivos de Registros de la página #52
(`H52-Registros-movil` y `H52-Tabla-escritorio`).

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#43](https://github.com/reinalx/mic-lessoner/issues/43)
(change `43-eliminar-entrada`): `DELETE /api/entries/{id}` → `204` y `POST /api/entries/{id}/restore` → `200 Entry`.

## What Changes

- **Menú ⋮ de cada entrada en «Registros»** (el `EntryOptions` de #17): bajo «Editar entrada», «Eliminar entrada» en
  rojo; en móvil con el icono de la papelera (`H41-Menu-movil`), en escritorio sin icono y con la tecla `Supr` a la
  derecha (`H41-Tabla-escritorio`).
- **`Supr` en escritorio**: con el foco en una fila de la tabla de «Registros» (o en su menú abierto), elimina esa
  entrada.
- **Hoja «Editar entrada»**: «Eliminar entrada» en rojo con la papelera al pie, bajo los botones de guardar
  (`H41-Editar-movil`), en móvil y en escritorio (donde la hoja es un diálogo) y en todas sus entradas: «Registros», una
  clase en curso o pasada y el modo «Completar». Al pulsarlo se cierra la hoja.
- **Sin confirmación**: al responder el servidor, la entrada desaparece de donde estaba y sale el aviso del sistema base
  «Entrada eliminada» con «Deshacer» durante **6 segundos** (`H41-Eliminada-movil`, `H41-Eliminada-escritorio`). Con
  «Deshacer» vuelve a su sitio con todos sus datos. Si se elimina otra entrada con el aviso visible, el aviso pasa a la
  nueva y la anterior ya no se puede recuperar.
- **Errores**: si falla al eliminar, la entrada no desaparece y sale «No se ha podido eliminar. La entrada sigue ahí.»
  con «Reintentar» (`H41-ErrorEliminar-movil`). Si falla al deshacer, la entrada sigue eliminada y sale
  «No se ha podido deshacer. La entrada sigue eliminada.» con «Reintentar».
- **Todo se refresca**: la entrada eliminada deja de aparecer y de contar en «Registros», en su clase (contadores
  incluidos), en pendientes (#38) y en las métricas; si estaba abierta en el detalle (#61), el detalle se cierra.
- **Acción reutilizable** `useDeleteEntry` exportada por `entries`, que usa el botón «Eliminar entrada» / «Eliminar»
  del detalle (PR 2 de reinalx/spa-lessoner#20).
- **Aviso del sistema base**: admite reemplazar un aviso por otro del mismo tipo, el aviso de error se anuncia como
  alerta con su borde y su «Reintentar» subrayado, y la región se coloca como en las mesas (encima del botón «Añadir» en
  móvil; abajo a la derecha en escritorio).
- Contrato sincronizado (`npm run api:sync`) con las dos operaciones y sus handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas`,
  `6-entradas-clase-activa`, `24-asignar-clase-entrada` y `17-ver-entradas-tabla`): eliminar una entrada y deshacerlo.
  La capacidad llega con changes aún sin archivar; este change solo añade requisitos (`ADDED`).

## Impact

- **Código**: `src/features/entries/` (API, `useDeleteEntry`, «Eliminar entrada» en `EntryOptions` y en
  `EditEntrySheet`, `Supr` en `EntryLogTable`, handlers de MSW, `index.ts`), `src/shared/ui/` (`ToastProvider`,
  `Toast.module.css`, icono `trash`) y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `DELETE /api/entries/{id}` y `POST /api/entries/{id}/restore` tal como los define reinalx/mic-lessoner#43.
- **Dependencias**: va apilada sobre la rama de reinalx/spa-lessoner#17 (`EntryOptions`, tarjeta y tabla de
  «Registros», `entryDetailPath`). Para sincronizar el contrato necesita la rama de reinalx/mic-lessoner#43 con su
  primer commit; mientras, se desarrolla contra MSW.
- **Backlog**: reinalx/spa-lessoner#20 (#61) pone en el pie del detalle «Eliminar entrada» (móvil) y «Eliminar»
  (escritorio) en su PR 2 llamando a `useDeleteEntry`, que ya cierra el detalle. #38
  ([reinalx/spa-lessoner#13](https://github.com/reinalx/spa-lessoner/issues/13)) y las métricas se refrescan solas si
  declaran `dependsOn: ['entries']`.

## Fuera de alcance

- Papelera o recuperar más tarde, y eliminar varias a la vez.
- Gesto de deslizar para eliminar (descartado en el diseño).
- El botón del pie del detalle: reinalx/spa-lessoner#20 (PR 2), con la acción de este change.
- El resto de la hoja «Editar entrada» (#12) y su selector Error/Mejora (#29, reinalx/spa-lessoner#10): aquí solo se
  añade «Eliminar entrada».
- El tamaño y el aspecto del menú ⋮ y de su «Editar entrada»: los pone #17.
