## Why

La historia [reinalx/mic-lessoner#55](https://github.com/reinalx/mic-lessoner/issues/55) pide filtrar «Registros» por
periodo, tipo, etiquetas, clase y pendientes, ver de un vistazo los filtros activos y cuántas entradas quedan, quitarlos
uno a uno o todos, y que se mantengan al volver a la tabla. Esta subtarea,
[reinalx/spa-lessoner#18](https://github.com/reinalx/spa-lessoner/issues/18), lo construye en la SPA sobre el listado de
[reinalx/spa-lessoner#17](https://github.com/reinalx/spa-lessoner/issues/17), con el contrato de
[reinalx/mic-lessoner#57](https://github.com/reinalx/mic-lessoner/issues/57).

Sigue la propuesta funcional acordada (`<!-- functional-brief: 55 -->`) y, al pie de la letra, el diseño aprobado en
[reinalx/mic-lessoner#56](https://github.com/reinalx/mic-lessoner/issues/56) (`<!-- design: 56 -->`): página «#55
Filtrar mis entradas» del canvas «Lessoner · Sistema visual», mesas `H55-Registros-movil`, `H55-Panel-movil`,
`H55-Periodo-movil`, `H55-SinResultados-movil`, `H55-Tabla-escritorio`, `H55-Etiquetas-escritorio`,
`H55-Periodo-escritorio` y `H55-SinResultados-escritorio`, que pintan `H52-Registros-movil` y `H52-Tabla-escritorio`
con su propiedad `filtros`.

## What Changes

- **Móvil** (`H55-Registros-movil`, `H55-Panel-movil`, `H55-Periodo-movil`):
  - Botón «Filtros» (icono de líneas) entre la lupa y ⋮ del encabezado de «Registros», con un distintivo negro con el
    número de filtros activos.
  - Con filtros activos, bajo el encabezado: una fila desplazable de chips oscuros con su valor y ✕ («Este mes»,
    «Gramática») y debajo «N entradas» y «Quitar filtros».
  - Panel en hoja inferior alta: «Filtros», «Quitar filtros» y ✕ (cierra sin aplicar); secciones **Periodo** (Esta
    semana, Este mes, Últimos 3 meses, Personalizado con «Desde» y «Hasta»), **Tipo** (Todos | Error | Mejora),
    **Etiquetas** (chips con ✓ y «Salen las que tengan cualquiera de las elegidas.»), **Clase** («Todas las clases»,
    una sola) y **Pendientes** («Solo las que falta completar»); pie fijo «Ver N entradas» («Ninguna entrada» con 0),
    que se actualiza mientras se elige y es lo único que aplica.
- **Escritorio** (`H55-Tabla-escritorio`, `H55-Etiquetas-escritorio`, `H55-Periodo-escritorio`): bajo el título,
  chips Periodo, Tipo, Etiquetas, Clase y Pendientes; activo = oscuro con su valor («Este mes», «Gramática +1»,
  «1 oct – 31 oct»); cada uno abre un desplegable de 300 px y aplica al momento; a la derecha, «N entradas» y «Quitar
  filtros».
- **Sin resultados** (`H55-SinResultados-*`): icono gris, «Ninguna entrada con estos filtros», «Prueba con otro periodo
  o quita alguno de los filtros.» y «Quitar filtros», distinto del vacío de #52.
- Filtros combinados (Y; etiquetas con O), mismo orden y misma carga progresiva; el error de carga es el de #52 y no
  pierde los filtros; las flechas ‹ › del detalle (#61, reinalx/spa-lessoner#20) recorren solo las filtradas.
- Los filtros se recuerdan en memoria mientras la app está abierta (al ir a otra pestaña, al detalle o a «Pendientes»
  y volver); al recargar o cerrar, «Registros» arranca sin filtros. Una etiqueta o clase eliminada se quita del filtro.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas`,
  `6-entradas-clase-activa`, `24-asignar-clase-entrada`, `17-ver-entradas-tabla`, `13-pendientes-completar`,
  `10-registrar-mejora` y `20-ver-detalle-entrada`): filtrar «Registros». La capacidad llega con changes aún sin
  archivar; este change solo añade requisitos (`ADDED`).

## Impact

- **Código**: `src/features/entries/` (criterios del listado, modelo y estado de los filtros, recuento, botón, panel,
  barra de escritorio, chips activos, sin resultados y `EntriesPage`), `src/features/class-sessions/` (el hueco del
  filtro de clase, sobre `ClassSessionOptions` de #24), `src/shared/ui` (`Sheet` con acción de cabecera, pie y tamaño
  alto; `EmptyState` con icono gris; `Switch` y `SegmentedControl`), `src/shared/format` (fecha «1 oct»),
  `src/app/router.tsx` y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `GET /api/entries` con los parámetros de reinalx/mic-lessoner#57 (`occurredFrom`, `occurredTo`, `timeZone`,
  `type`, `tagId`, `classSession`) y `pending` de #40, tal cual.
- **Dependencias entre PRs**: va apilada sobre la rama de reinalx/spa-lessoner#13 (que va sobre #17) y usa el tipo de
  entrada de reinalx/spa-lessoner#10 y la lista visible de reinalx/spa-lessoner#20. Ninguna está aprobada todavía.

## Fuera de alcance

- Búsqueda por texto: [#58](https://github.com/reinalx/mic-lessoner/issues/58) (la lupa sigue sin acción).
- Guardar filtros con nombre y recordarlos tras recargar (la issue hablaba de la URL; la propuesta acordada pide que
  se olviden al recargar, design.md §3).
- Filtrar la pantalla «Pendientes» de #38 o el listado de una clase.
- Varias clases a la vez y excluir etiquetas o tipos.
