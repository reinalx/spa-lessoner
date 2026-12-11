## Why

La historia [reinalx/mic-lessoner#71](https://github.com/reinalx/mic-lessoner/issues/71) pide ver en qué tipo de error
se falla más en el periodo elegido, cómo cambia cada etiqueta frente al periodo anterior, qué se ha dejado de fallar y
abrir los registros de cada etiqueta. Hoy Métricas tiene el resumen (#65) y tendrá la evolución (#68). Esta subtarea,
[reinalx/spa-lessoner#23](https://github.com/reinalx/spa-lessoner/issues/23), añade la tercera sección, «Por tipo de
error», con el diseño aprobado en [reinalx/mic-lessoner#72](https://github.com/reinalx/mic-lessoner/issues/72): página
[#71 Por tipo de error](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h71) del canvas «Lessoner · Sistema
visual» (mesas `H71-PorTipo-movil`, `H71-PorTipoSinAnterior-movil`, `H71-PorTipoSinErrores-movil`,
`H71-PorTipoCargando-movil`, `H71-PorTipoFallo-movil` y `H71-PorTipo-escritorio`). Consume el contrato que publica la
`[BE]` [reinalx/mic-lessoner#73](https://github.com/reinalx/mic-lessoner/issues/73) (change `73-errores-por-etiqueta`).

Sigue la propuesta funcional acordada en #71 (comentario `<!-- functional-brief: 71 -->`) y sus criterios de
aceptación: la sección sigue el periodo elegido arriba y compara con el mismo periodo que el resumen; arriba, «Dónde más
fallo» (3 etiquetas) y «Lo que he mejorado» (hasta 3, «antes → ahora»); debajo, el ranking con barra, número, veredicto
(«↑ Sube», «↓ Baja», «= Estable» o «Nueva») y el número anterior, 6 visibles y «Ver las N etiquetas»; «Sin etiqueta»
dentro del ranking y fuera de los destacados; tocar una etiqueta abre Registros filtrado por ella (o por «Sin
etiqueta»), por las fechas del periodo y por tipo «Error»; carga y error propios.

Registros ya filtra por tipo y por etiquetas, pero no por «Sin etiqueta»: se añade como una opción más del filtro de
etiquetas, para que al llegar desde Métricas el filtro aplicado se vea y se pueda quitar.

## What Changes

- Sección `ErrorsByTagSection` en `MetricsPage`, debajo de «Evolución», con la cabecera de las demás («Por tipo de
  error» y «Errores por etiqueta · 1–10 dic frente a 1–10 nov»), su esqueleto y su error con «Reintentar».
- «Dónde más fallo» en tarjeta oscura (primer puesto en amarillo), «Lo que he mejorado» («9 → 3», «Ya no la fallas»)
  y «Todas las etiquetas» con barra naranja proporcional (gris para «Sin etiqueta»), veredicto con flecha y palabra y
  «antes N». En el móvil, 6 filas y «Ver las N etiquetas» / «Ver menos»; en escritorio, los destacados en una columna
  de 360 px y el ranking completo como tabla.
- Estados: sin periodo anterior (sin veredictos ni «Lo que he mejorado»), sin errores en el periodo («Ningún error en
  este periodo» y «Lo que he mejorado»), sin errores en ninguno de los dos, ninguna mejora, cargando y error.
- Cada fila (y cada destacado) abre Registros con el periodo, el tipo «Error» y la etiqueta (o «Sin etiqueta») como
  únicos filtros.
- Registros: «Sin etiqueta» en el filtro de etiquetas (chip en el panel del móvil, casilla en el desplegable de
  escritorio), su valor en los filtros activos y `untagged=true` en la petición.
- Contrato sincronizado (`openapi.yml`, `schema.d.ts`) y mocks de MSW de `GET /api/metrics/errors-by-tag`.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `metrics`: la pantalla de Métricas añade la sección «Por tipo de error».
- `entries`: el filtro de etiquetas de Registros admite «Sin etiqueta».

## Impact

- `src/features/metrics/` (`api/`, `model/`, `hooks/`, `components/`, `pages/MetricsPage.tsx`, `testing/`).
- `src/features/entries/` (filtros: modelo, etiquetas, panel, barra de escritorio, criterio de la petición y el hook
  exportado para abrir Registros).
- `src/shared/api/openapi.yml` y `schema.d.ts` regenerados.
- Test de app nuevo `src/app/metricsErrorsByTag.test.tsx`.
- Depende de reinalx/spa-lessoner#22 (change `22-evolucion-errores`, aún sin implementar): la sección va debajo de
  «Evolución», reutiliza su cabecera de sección, su regla de visibilidad y su hook para abrir Registros. La rama se apila
  sobre la de #22.

## Fuera de alcance

- La evolución de cada etiqueta en el tiempo, comparar etiquetas entre sí, crear o editar etiquetas desde Métricas y
  contar las mejoras por etiqueta.
- Un selector de periodo propio de la sección o recordar si el ranking estaba desplegado.
- Cambiar otros filtros de Registros o leer los filtros de la URL.
