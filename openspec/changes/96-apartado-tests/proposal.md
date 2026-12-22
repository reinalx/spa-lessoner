## Why

La historia [reinalx/mic-lessoner#146](https://github.com/reinalx/mic-lessoner/issues/146) «Ver qué errores tengo
para repasar» (épica [#143](https://github.com/reinalx/mic-lessoner/issues/143), fase 1) abre el apartado «Tests»: al
entrar se ve cuántas entradas hay para repasar hoy, cuántas son nuevas y cuántas están dominadas, se puede empezar o
continuar un repaso y, cuando toca repasar, la tarjeta se resalta y «Tests» lleva un punto en la navegación. Esta
subtarea, [reinalx/spa-lessoner#96](https://github.com/reinalx/spa-lessoner/issues/96), construye en la SPA la feature
`practice` con esa pantalla y el aviso, sobre el contrato que publica la `[BE]`
[reinalx/mic-lessoner#148](https://github.com/reinalx/mic-lessoner/issues/148) (change `148-resumen-repaso`).

- Propuesta funcional acordada: último comentario `<!-- functional-brief: 146 -->` de la historia (v2, tras el diseño).
- Diseño aprobado en [#147](https://github.com/reinalx/mic-lessoner/issues/147) (`<!-- design: 147 -->`), página
  [#146 Qué tengo para repasar](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h146) del canvas «Lessoner ·
  Sistema visual». Mesas: `H146-Tests-movil` (prop `estado`: `toca`, `normal`, `medias`, `aldia`, `vacia`,
  `cargando`, `error`) con sus variantes `H146-TestsNormal-movil`, `H146-TestsMedias-movil`, `H146-TestsAlDia-movil`,
  `H146-TestsVacia-movil`, `H146-TestsCargando-movil` y `H146-TestsError-movil`; `H146-AvisoNav-movil` y
  `H146-Tests-escritorio`.

## What Changes

- **Navegación con «Tests»**: *Registros · Clases · Tests · Métricas* en la barra inferior del móvil (cuatro huecos
  iguales) y en el menú lateral de escritorio, con el icono de portapapeles con check.
- **Punto «te toca repasar»** en «Tests»: punto negro de 8 px sin número, en el icono en el móvil y al final de la fila
  en escritorio, desde cualquier apartado; el nombre accesible pasa a «Tests, te toca repasar». Nunca con una clase en
  curso (lo resuelve el backend en `reminder`).
- **Pantalla «Tests»** (`/tests`), con `GET /api/practice/summary?timeZone=<zona del dispositivo>`:
  - tarjeta de repaso en tres variantes: *toca repasar* (amarilla, «Te toca repasar», «Llevas N clases sin
    repasar»), *para hoy* (neutra, «Repasa cuando te venga bien») y *repaso a medias* («7 de 20 respondidas», barra de
    tramos, «Continuar repaso»); con la cifra de para repasar, la barra de dos tramos *nuevas · para recordar*,
    «Empezar repaso» y «Hasta 20 preguntas»;
  - *al día*: «Estás al día» con el siguiente repaso («Siguiente repaso: jueves 18, con 5»);
  - *sin entradas*: «Aún no hay nada que repasar» con «Registrar un error», que abre la hoja de nueva entrada;
  - progreso: «N dominadas» y la escalera fija de niveles («Cada acierto la aleja un poco más»);
  - «Repasos anteriores» con su estado vacío («Aún no has terminado ningún repaso»);
  - carga (tarjeta en gris) y error («No se han podido cargar tus repasos» con «Reintentar», sin poder empezar).
- **Refresco**: las cifras se piden al entrar en Tests (también al volver de un repaso) y se refrescan al registrar,
  editar o eliminar entradas y al empezar o terminar una clase.
- Movimiento del diseño: pulsación a escala 0,97, entrada escalonada de las tarjetas, aparición del punto y, con
  movimiento reducido, solo fundidos.

Fuera de alcance:
- El repaso en sí (#149, reinalx/spa-lessoner#97): «Empezar repaso» y «Continuar repaso» llevan a `/tests/repaso`, cuya
  pantalla y ruta construye esa subtarea. El resultado (#152) y la lista de repasos anteriores y de dominadas (#155).
- Tests periódicos y su configuración (fase 2) y notificaciones del móvil.
- Cambios en el backend: el contrato es el de reinalx/mic-lessoner#148, tal cual.

## Capabilities

### New Capabilities
- `practice`: el apartado «Tests» con el resumen de repaso, sus estados y el aviso «te toca repasar» en la navegación.

### Modified Capabilities
- `layout`: «Navegación principal» se sustituye por «Secciones de la navegación principal», con cuatro secciones y «Tests» entre «Clases» y «Métricas».

## Impact

- `src/shared/api/openapi.yml` y `schema.d.ts` regenerados con `npm run api:sync` desde la rama de
  `feat/148-resumen-repaso` de `mic-lessoner` (o, mientras no exista, mocks de MSW del contrato del change de #148).
- `src/features/practice/` nueva (api, hooks, model, components, pages, testing e `index.ts`); `src/features/README.md`.
- `src/app/layout/navigation.ts` y `AppLayout.tsx` (indicadores por sección), `src/app/router.tsx` (ruta `/tests`).
- `src/shared/api/dependentQueries.ts` (recurso `class-sessions`) y las mutaciones de empezar y terminar clase en
  `class-sessions`.
- `src/shared/ui/Icon.tsx` (iconos nuevos) y la zona horaria del dispositivo, que pasa de `metrics` a `src/shared`.
