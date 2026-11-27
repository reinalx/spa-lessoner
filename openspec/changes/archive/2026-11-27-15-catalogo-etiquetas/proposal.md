## Why

La historia [reinalx/mic-lessoner#45](https://github.com/reinalx/mic-lessoner/issues/45) pide clasificar las entradas
con etiquetas desde el primer uso: elegir una o varias al registrar y al editar, con las más usadas primero, que una
entrada sin etiquetas quede pendiente y que cada etiqueta se distinga por su color en listados y gráficos. Esta
subtarea, [reinalx/spa-lessoner#15](https://github.com/reinalx/spa-lessoner/issues/15), lo implementa en la SPA sobre
el contrato de la `[BE]` [reinalx/mic-lessoner#47](https://github.com/reinalx/mic-lessoner/issues/47) (change
`47-catalogo-etiquetas`). Añade el selector y los chips a los formularios y las listas que dejan otras propuestas
aprobadas, sin rehacerlos: «Nueva entrada» ([#9](https://github.com/reinalx/spa-lessoner/issues/9)), «Editar entrada»
([#12](https://github.com/reinalx/spa-lessoner/issues/12)), la clase en curso con su formulario fijo
([#6](https://github.com/reinalx/spa-lessoner/issues/6)) y el refresco tras guardar
([#11](https://github.com/reinalx/spa-lessoner/issues/11)).

- Diseño: el de la historia, [reinalx/mic-lessoner#46](https://github.com/reinalx/mic-lessoner/issues/46), aún no está
  hecho. Esta propuesta se apoya en el sistema visual base de
  [reinalx/mic-lessoner#7](https://github.com/reinalx/mic-lessoner/issues/7),
  [Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD) («Fundamentos»: 8 pares de color para
  etiquetas con contraste AA; «Componentes base»: chips), y en los diseños aprobados de la épica #12: el chip de color
  en la tarjeta y en la columna «Etiquetas» de la tabla ([#17](https://github.com/reinalx/mic-lessoner/issues/17)), y
  los chips de selección múltiple con «Más etiquetas» de «Completar pendientes» y las «Etiquetas más repetidas» con su
  barra de color ([#20](https://github.com/reinalx/mic-lessoner/issues/20), `H19-Completar-movil` y
  `H19-Resumen-movil`). Lo que #46 tiene que decidir queda en las preguntas abiertas de design.md, sin bloquear.

## What Changes

- Feature `tags` (hoy vacía):
  - consulta del catálogo (`GET /api/tags`), en el orden del servidor, que se vuelve a pedir al guardar o editar una
    entrada para que la siguiente vez salgan primero las más usadas;
  - `TagPicker`: selector de etiquetas con chips de selección múltiple, las 6 primeras a la vista, las elegidas siempre
    visibles y «Más etiquetas» para ver todas, con estados de carga, error y vacío;
  - `TagList` y `TagChip`: las etiquetas de una entrada como chips con su color, para tarjetas, tabla y detalle;
  - `tagColor(clave)`: el par fondo/texto de cada clave de color del contrato, para chips y gráficos.
- Paleta de etiquetas de `shared/ui`: pasa de 8 pares sin nombre a 12 con la clave del contrato. Los 8 del sistema base
  no cambian; los 4 nuevos son provisionales hasta #46.
- Feature `entries`:
  - «Nueva entrada» (hoja) y el formulario fijo de la clase en curso: elegir etiquetas; se envían en `tagIds`, forman
    parte del borrador y del contenido que decide si un reintento reutiliza la clave de idempotencia;
  - «Editar entrada»: las etiquetas actuales elegidas; se envían solo si cambian; el aviso de lo que falta incluye las
    etiquetas, y «Completar» lleva a lo primero que falte;
  - una etiqueta que ya no existe (`404 TAG_NOT_FOUND`) se quita de la selección sin perder lo escrito;
  - las tarjetas y la tabla de la clase en curso muestran las etiquetas de cada entrada.
- Contrato sincronizado (`npm run api:sync`) con `GET /api/tags`, `Tag`, `TagColor`, `tagIds` y `Entry.tags`, y
  handlers de MSW de etiquetas.

## Capabilities

### New Capabilities
- `tags`: catálogo de etiquetas en la SPA: selector, chips con color y orden por uso.

### Modified Capabilities
- `entries`: etiquetas al registrar y al editar, etiqueta que ya no existe, etiquetas en tarjetas y tabla, y lo que
  falta para completar una entrada. La capacidad la crean `9-registro-rapido`, `6-entradas-clase-activa` y
  `12-editar-entrada`, aún sin archivar: este change modifica sus requisitos «Abrir la edición de una entrada» y
  «Formulario de edición» (#12) y «Tarjeta de entrada», «Tabla de entradas» y «Formulario fijo de entrada» (#6), así
  que se archiva después que ellos.

## Impact

- `src/features/tags/` (nueva), `src/shared/ui/tagColors.ts` y `Chip.tsx`, `src/features/entries/` (modelo del
  borrador y de la edición, `saveFailure`, `EntryForm`, `InlineEntryForm`, `EditEntryForm`, `EntryCard`, `EntryTable`
  y sus handlers de MSW), `src/shared/api/openapi.yml` y `schema.d.ts`.
- **API**: la de reinalx/mic-lessoner#47, tal cual; se sincroniza desde la rama `feat/47-catalogo-etiquetas`.
- **Dependencias entre PRs**: necesita el formulario y `useEntryCapture` de #9, `dependentQueries.ts` de #11, las
  tarjetas, la tabla y el formulario fijo de #6, y la edición de #12, todo aún sin implementar. Va apilada sobre la rama
  de #12 (que va sobre la de #6). Ver en design.md cómo partirla si no están.
- **Otras historias**: «Completar pendientes» y las «Etiquetas más repetidas» de
  [#19](https://github.com/reinalx/mic-lessoner/issues/19) (reinalx/spa-lessoner#7), la tabla
  (reinalx/spa-lessoner#17) y el detalle (reinalx/spa-lessoner#20) reutilizan `TagPicker`, `TagList` y `tagColor`.

## Fuera de alcance

- Crear, renombrar o eliminar etiquetas, también «Crear etiqueta» desde el formulario, y la pantalla «Etiquetas» del
  menú: [#48](https://github.com/reinalx/mic-lessoner/issues/48) ([reinalx/spa-lessoner#16](https://github.com/reinalx/spa-lessoner/issues/16)).
  `TagPicker` deja sitio para esa acción.
- «Completar pendientes» y las «Etiquetas más repetidas» del resumen de una clase:
  [#19](https://github.com/reinalx/mic-lessoner/issues/19) (reinalx/spa-lessoner#7).
- Filtrar por etiqueta ([#55](https://github.com/reinalx/mic-lessoner/issues/55)), la tabla de registros
  (reinalx/spa-lessoner#17), el detalle (reinalx/spa-lessoner#20) y las métricas por etiqueta.
- Modo oscuro de la paleta.
