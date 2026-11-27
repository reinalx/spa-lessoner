## Why

La historia [reinalx/mic-lessoner#58](https://github.com/reinalx/mic-lessoner/issues/58) pide buscar una palabra o
expresión en las entradas para encontrar rápido si ya se cometió un error parecido. Esta subtarea,
[reinalx/spa-lessoner#19](https://github.com/reinalx/spa-lessoner/issues/19), da comportamiento a la lupa de
«Registros» en móvil y pone el buscador de escritorio, con resultados que se actualizan mientras se escribe y el
subrayado de lo que coincide, trasladando al pie de la letra el diseño aprobado en
[reinalx/mic-lessoner#59](https://github.com/reinalx/mic-lessoner/issues/59) (canvas «Lessoner · Sistema visual»,
página «#58 Buscar entradas»: mesas `H58-Buscando-movil`, `H58-SinCoincidencias-movil`, `H58-Buscando-escritorio` y
`H58-SinCoincidencias-escritorio`, que pintan `H52-Registros-movil` y `H52-Tabla-escritorio` con sus propiedades
`busqueda` y `filtros`; y el buscador en reposo del layout base `Escritorio`). Consume tal cual `q` y `highlights` de
`GET /api/entries` de [reinalx/mic-lessoner#60](https://github.com/reinalx/mic-lessoner/issues/60).

Sigue la propuesta funcional acordada v2 (`<!-- functional-brief: 58 -->`): la búsqueda abarca frase original, forma
correcta, explicación, nombres de etiquetas y nombre de la clase.

## What Changes

- **Móvil (< 900 px)**: al tocar la lupa «Buscar» del encabezado de «Registros», el encabezado se sustituye por «←»
  («Salir de la búsqueda»), el campo de búsqueda enfocado (lupa, texto de ejemplo «Buscar en frases y explicaciones»,
  ✕ «Borrar la búsqueda») y el botón de filtros de #55. Los chips de filtros activos siguen debajo.
- **Escritorio (≥ 900 px)**: buscador de 360 px siempre visible a la derecha del título «Registros», con el texto de
  ejemplo «Buscar en frases y explicaciones», ✕ y la pista `/`; la tecla `/` lo enfoca.
- **Resultados mientras se escribe**, tras una pausa de 300 ms; con menos de 2 caracteres se ve la lista normal. Mismo
  orden por fecha y agrupación por días; se combina con los filtros de #55.
- **Subrayado gris** (2 px, separado 3 px) de lo que coincide en la frase original, en la forma correcta (dentro del
  marcador amarillo), en la explicación y en el chip de la etiqueta que coincide. Si solo coincide la clase, la entrada
  sale sin subrayado.
- **Contador**: en móvil, «N entradas» encima de los resultados (o el contador de la fila de filtros si hay filtros
  activos); en escritorio, el contador de la fila de filtros de #55, que cuenta búsqueda y filtros juntos.
- **Mientras se busca no se ve la banda de pendientes.**
- **Sin coincidencias**: lupa gris, «Nada coincide con «…»», «Revisa lo que has escrito o prueba con otra palabra.» y,
  si hay filtros activos, «Quitar filtros».
- **Error**: el aviso de #52 con «Reintentar», sin perder el texto escrito.
- **La búsqueda se recuerda mientras la app está abierta**, como los filtros; al recargar, «Registros» arranca sin
  búsqueda. Las flechas ‹ › del detalle (#61) recorren solo los resultados.
- Contrato sincronizado (`npm run api:sync`) con `q` y `highlights`, y handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas`,
  `6-entradas-clase-activa`, `24-asignar-clase-entrada` y de los changes sin archivar `17-ver-entradas-tabla`,
  `13-pendientes-completar` y `18-filtrar-entradas`): buscar en «Registros». Solo añade requisitos (`ADDED`).

## Impact

- **Código**: `src/features/entries/` (modelo y almacén de la búsqueda, atajo `/`, campo móvil y de escritorio, texto
  subrayado, `CorrectedPhrase` con tramos, tarjeta, tabla, contador, «Nada coincide» y `EntriesPage`),
  `src/features/tags` (`TagList`/`TagChip` con tramos), `src/shared/ui` (`Chip` con contenido, `HighlightedText`),
  `src/app/layout` (`RouteHandle.renderHeader` para sustituir el encabezado móvil) y `src/shared/api` (`openapi.yml` y
  `schema.d.ts`).
- **API**: `GET /api/entries` con `q` y `EntryPage.highlights`, tal como los define reinalx/mic-lessoner#60.
- **Dependencias**: va apilada sobre reinalx/spa-lessoner#18 (que va sobre #13 y #17) y usa #20 (detalle) y #10
  (tipo). Para sincronizar el contrato necesita la rama de reinalx/mic-lessoner#60 con su primer commit; mientras, MSW.

## Fuera de alcance

- Sugerencias o autocompletado.
- Ordenar por relevancia.
- Subrayar en el detalle de #61 o en la clase (la lista no la muestra).
- Los filtros, su panel y su almacén: #55 (reinalx/spa-lessoner#18).
- Cambiar la tolerancia: la decide el servidor (reinalx/mic-lessoner#60).
