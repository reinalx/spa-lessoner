## Why

La historia [reinalx/mic-lessoner#65](https://github.com/reinalx/mic-lessoner/issues/65) pide ver los indicadores
clave de un periodo comparados con el periodo anterior, para saber de un vistazo si el estudiante mejora. Hoy la
sección Métricas de la SPA es una página provisional. Esta subtarea,
[reinalx/spa-lessoner#21](https://github.com/reinalx/spa-lessoner/issues/21), construye la pantalla con el diseño
aprobado en [reinalx/mic-lessoner#66](https://github.com/reinalx/mic-lessoner/issues/66): página
[#65 Resumen de un periodo](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h65) del canvas «Lessoner · Sistema
visual» (mesas `H65-Metricas-movil`, `H65-Fechas-movil` y sus variantes, `H65-Metricas-escritorio` y
`H65-Fechas-escritorio`). Consume el contrato que publica la `[BE]`
[reinalx/mic-lessoner#67](https://github.com/reinalx/mic-lessoner/issues/67) (change `67-resumen-periodo`).

Sigue la propuesta funcional acordada en #65 (comentario `<!-- functional-brief: 65 -->`) y sus criterios de
aceptación: atajos Semana / Mes / 3 meses / Año («Mes» al entrar) y rango personalizado; comparación por defecto con
los mismos días del tramo anterior y fechas de comparación editables; media de errores por clase como indicador
principal, total de errores, total de mejoras, número de clases y proporción errores / mejoras, cada uno con su valor
anterior y la diferencia, sin porcentajes; veredicto «a mejor / a peor» con flecha y palabra (no solo color) solo en
errores, media y proporción.

## What Changes

- Feature `metrics` (hoy vacía): página `MetricsPage` en `/metricas`, que sustituye a la provisional.
- Cálculo de los tramos en la SPA, con la fecha y la zona del dispositivo:
  - Semana: de lunes a hoy frente a los mismos días de la semana anterior.
  - Mes: del día 1 a hoy frente a los mismos días del mes anterior (1–10 dic frente a 1–10 nov).
  - 3 meses: los tres últimos meses hasta hoy frente a los tres anteriores (10 sep – 10 dic frente a 10 jun – 9 sep).
  - Año: del 1 de enero a hoy frente al mismo tramo del año anterior.
  - Personalizado: el periodo que elija el usuario, comparado por defecto con los mismos días justo anteriores; las
    fechas de comparación se pueden cambiar y volver a la automática.
- Pantalla según el diseño: selector de periodo, línea de fechas con «Cambiar» / «Elegir fechas», tarjeta oscura de la
  media con veredicto, frase y barra «antes / ahora», tarjeta «Errores frente a mejoras», tres tarjetas de totales,
  aviso de clase en curso y estados de carga, vacío, error, sin comparación y sin clases.
- Hoja (móvil) / diálogo (escritorio) «Elegir fechas»: periodo, comparación automática o elegida, duración de los dos
  tramos, aviso si no duran lo mismo y validación de fechas al revés.
- Contrato sincronizado (`openapi.yml`, `schema.d.ts`) y mocks de MSW de `GET /api/metrics/summary`.
- `class-sessions` exporta un aviso de clase en curso con texto propio, y `entries` deja elegir el texto del botón
  en línea de «Añadir entrada» (para «Registrar un error» del estado vacío).

## Capabilities

### New Capabilities
- `metrics`: pantalla de Métricas con el resumen de un periodo comparado con el anterior.

### Modified Capabilities
<!-- Ninguna: los cambios en class-sessions y entries son de composición, sin cambiar su comportamiento. -->

## Impact

- `src/features/metrics/` (nueva: `api/`, `model/`, `hooks/`, `components/`, `pages/`, `testing/`, `index.ts`).
- `src/app/router.tsx` (ruta `metricas`) y test de app `src/app/periodMetrics.test.tsx`.
- `src/features/class-sessions` (export de `ActiveClassNotice`) y `src/features/entries` (texto del botón en línea).
- `src/shared/api/openapi.yml` y `schema.d.ts` regenerados.

## Fuera de alcance

- La gráfica de evolución en el tiempo ([#68](https://github.com/reinalx/mic-lessoner/issues/68)) y el desglose por tipo
  de error ([#71](https://github.com/reinalx/mic-lessoner/issues/71)); el escritorio deja el sitio libre debajo.
- Exportar los datos.
- Recordar el periodo elegido entre visitas: al entrar siempre sale «Mes».
- Cualquier cambio en el resto de pantallas.
