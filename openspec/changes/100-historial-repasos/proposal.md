## Why

La historia [reinalx/mic-lessoner#155](https://github.com/reinalx/mic-lessoner/issues/155) «Ver mi historial de repasos y
lo que he dominado» (épica [#143](https://github.com/reinalx/mic-lessoner/issues/143)) completa «Tests»: hoy la escalera de
niveles es un dibujo fijo y «Repasos anteriores» está siempre vacío. Esta subtarea,
[reinalx/spa-lessoner#100](https://github.com/reinalx/spa-lessoner/issues/100), lo llena con datos y añade las listas
completas y el estado de repaso de cada entrada, sobre el contrato de la `[BE]`
[reinalx/mic-lessoner#157](https://github.com/reinalx/mic-lessoner/issues/157) (change `157-historial-repasos`).

- Propuesta funcional acordada: comentario `<!-- functional-brief: 155 -->` de la historia. El «Alcance» de la #100 es anterior.
- Diseño aprobado en [#156](https://github.com/reinalx/mic-lessoner/issues/156) (`<!-- design: 156 -->`), página
  [#155 Historial y progreso](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h155) del canvas. Mesas:
  - Tests: `H155-Tests-movil` (`estado` y `historial`), `H155-TestsUnRepaso-movil`, `H155-TestsSinRepasos-movil`,
    `H155-TestsCargando-movil` y `H155-Tests-escritorio`;
  - listas: `H155-Repasos-movil`, `H155-RepasosCargando-movil`, `H155-RepasosError-movil`, `H155-Resisten-movil`,
    `H155-Dominadas-movil` y `H155-Repasos-escritorio`;
  - detalle de una entrada: `H155-Detalle-movil`, `H155-Detalle-escritorio`, `H155-BloqueRepaso` y
    `H155-BloqueRepasoEstados-movil`.

## What Changes

- **Tests**, debajo de la tarjeta de repaso, que no cambia: «Tus niveles» (las entradas de cada nivel y las dominadas), «Tus
  resultados» (el porcentaje de los últimos 10 repasos completos y una barra por repaso), «Se te resisten» (las 3 primeras) y
  «Repasos anteriores» (los 3 últimos). Sustituyen a la escalera fija, a la tarjeta de dominadas y al título gris.
- **Tres listas completas**, por páginas: `/tests/anteriores` (agrupada por meses), `/tests/se-resisten` y `/tests/dominadas`.
- **Detalle de una entrada**: el bloque «Repaso», encima de «Clase», con su nivel, cuándo le toca y sus aciertos y fallos. Al
  cerrar un detalle abierto desde Tests o desde una lista, se vuelve ahí.
- **Resultado de un repaso**: se abre también desde «Repasos anteriores». Si hay otro repaso a medias, su botón dice «Continuar
  repaso» en vez de «Empezar otro repaso»: la #152 dejó este caso para la #155.
- **Escritorio**: las cuatro secciones en dos filas de dos.

Fuera de alcance:
- Rachas, un repaso solo con las que se resisten, cambios en Métricas y filtrar, buscar o borrar repasos anteriores.
- Las reglas (qué se resiste, el porcentaje, los totales): las decide el backend.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `practice`: las secciones de Tests, las tres listas completas, el estado de repaso de una entrada y el siguiente paso del
  resultado con otro repaso a medias.
- `entries`: el detalle muestra el estado de repaso de la entrada y, al cerrarse, vuelve a donde se abrió.

## Impact

- `src/shared/api/openapi.yml` y `schema.d.ts`, con `npm run api:sync` desde la rama `feat/157-historial-repasos` de
  `mic-lessoner` (o mocks de MSW de su contrato mientras no exista).
- `src/features/practice/`: `PracticePage`, las páginas de las listas, `components/`, `model/`, `hooks/`, `api/`, `testing/`, y el
  bloque de repaso que exporta.
- `src/features/entries/`: `EntryDetailRoute`, `EntryDetailView`, `EntryDetailContent`, el origen del detalle e `index.ts`.
- `src/app/router.tsx`: las rutas nuevas y el bloque de repaso en el detalle.
- `src/shared/`: el enlace de volver (hoy en `settings`), el formato de los meses (hoy en `class-sessions`) y los colores de los
  niveles.
- Necesita publicado el backend de reinalx/mic-lessoner#157.
