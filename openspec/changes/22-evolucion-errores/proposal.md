## Why

La historia [reinalx/mic-lessoner#68](https://github.com/reinalx/mic-lessoner/issues/68) pide ver cómo evolucionan los
errores semana a semana o mes a mes y una frase que diga si la tendencia va a mejor, a repasar o igual. Hoy Métricas
solo enseña el resumen de un periodo (#65). Esta subtarea, [reinalx/spa-lessoner#22](https://github.com/reinalx/spa-lessoner/issues/22),
añade la sección «Evolución» debajo del resumen, con el diseño aprobado en
[reinalx/mic-lessoner#69](https://github.com/reinalx/mic-lessoner/issues/69): página
[#68 Evolución](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h68) del canvas «Lessoner · Sistema visual»
(mesas `H68-Metricas-movil`, `H68-Periodo-movil`, `H68-PeriodoEnCurso-movil`, `H68-PeriodoSinClases-movil`,
`H68-PocosDatos-movil`, `H68-EvoCargando-movil`, `H68-EvoError-movil`, `H68-Metricas-escritorio` y
`H68-Periodo-escritorio`). Consume el contrato que publica la `[BE]`
[reinalx/mic-lessoner#70](https://github.com/reinalx/mic-lessoner/issues/70) (change `70-evolucion-errores`).

Sigue la propuesta funcional acordada en #68 (comentario `<!-- functional-brief: 68 -->`, versión v2) y sus criterios
de aceptación: la sección sigue el periodo elegido arriba (sin selector propio); una gráfica con dos pestañas, «Media
por clase» (por defecto) y «Errores y mejoras»; los periodos sin clases se distinguen de los de cero errores; el periodo
elegido y el periodo en curso se marcan; al tocar un periodo se ven sus cifras y se abren sus registros; una línea de
tendencia con flecha y palabra; y se lee bien en el móvil.

## What Changes

- Sección `EvolutionSection` en `MetricsPage`, debajo del resumen, con su propia carga y su propio error.
- Granularidad según el periodo elegido: «Semana» → semanas; «Mes», «3 meses» y «Año» → meses; fechas propias → semanas
  si el rango dura 31 días o menos y meses si dura más.
- Gráficas en SVG propio (sin librería nueva): línea de la media por clase con la media de cada bloque en discontinua, y
  barras de errores y mejoras; huecos «Sin clases», periodo en curso con punto hueco o barras rayadas y banda del periodo
  elegido.
- Línea de tendencia (`↓ A mejor`, `↑ A repasar`, `= Igual`) o «Aún faltan clases para ver tu evolución» con el porqué.
- Cifras del periodo tocado (o arrastrado con el dedo): fechas, clases, media, errores, mejoras, comparación con el
  periodo anterior con clases y «Ver los N registros», que abre Registros filtrado por esas fechas. En escritorio, en una
  columna junto a la gráfica.
- Contrato sincronizado (`openapi.yml`, `schema.d.ts`) y mocks de MSW de `GET /api/metrics/evolution`.
- `entries` exporta una forma de abrir Registros con un periodo de fechas como único filtro.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `metrics`: la pantalla de Métricas añade la sección de evolución. La capacidad la crea `21-resumen-periodo`, ya
  mergeado y aún sin archivar; este change solo añade requisitos.

## Impact

- `src/features/metrics/` (`api/`, `model/`, `hooks/`, `components/`, `pages/MetricsPage.tsx`, `testing/`).
- `src/features/entries/` (hook exportado para abrir Registros con un periodo).
- `src/shared/api/openapi.yml` y `schema.d.ts` regenerados.
- Test de app nuevo `src/app/metricsEvolution.test.tsx`.

## Fuera de alcance

- El desglose por tipo de error y el error más común ([#71](https://github.com/reinalx/mic-lessoner/issues/71)), que irá
  debajo con la misma cabecera de sección.
- Líneas de tendencia calculadas, objetivos y exportar los datos.
- Un selector de tiempo propio de la sección o recordar la pestaña elegida entre visitas.
- Cambios en el resumen de #65 o en el comportamiento de Registros (solo se le pasa un filtro de fechas).
