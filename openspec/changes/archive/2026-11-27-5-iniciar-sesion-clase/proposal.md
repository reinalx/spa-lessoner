## Why

La historia [reinalx/mic-lessoner#13](https://github.com/reinalx/mic-lessoner/issues/13) pide poder empezar una clase
desde la pantalla principal sin rellenar nada, verla en todo momento mientras dura y no perderla al recargar. Esta
subtarea, [reinalx/spa-lessoner#5](https://github.com/reinalx/spa-lessoner/issues/5), lo lleva a la SPA siguiendo el
diseño aprobado en [reinalx/mic-lessoner#14](https://github.com/reinalx/mic-lessoner/issues/14):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página **#13 Iniciar una sesión de
clase** (mesas `H13-*`).

Consume el contrato que publica la `[BE]` [reinalx/mic-lessoner#15](https://github.com/reinalx/mic-lessoner/issues/15)
(change `15-iniciar-sesion-clase`), sin cambiarlo.

## What Changes

- Feature `class-sessions`, la primera con datos de negocio:
  - **Empezar clase**: banda bajo la barra superior en móvil y tarjeta al pie del menú lateral en escritorio. Abre una
    hoja (un diálogo en escritorio) con «Título» y «Nota» opcionales, sin abrir el teclado, y el botón «Empezar clase».
    Al empezar, se sigue en la misma pantalla, la banda pasa a «Clase en curso» y sale el aviso «Clase empezada. Lo
    que apuntes irá a ella.».
  - Estados de la hoja: «Empezando…»; sin conexión, la hoja sigue abierta con lo escrito, el aviso «Sin conexión. La
    clase no ha empezado, pero lo que has escrito sigue aquí.» y el botón «Reintentar».
  - **Ya hay una clase en curso** (`409` del servidor): diálogo con el título y la hora de inicio de la clase en curso,
    «Volver a la clase» y «Finalizarla y empezar otra», que empieza la nueva con lo que se acaba de escribir.
  - **Indicador de clase en curso** en el layout de las pantallas principales: «Clase en curso · HH:MM» y «Ver clase».
    Se recupera del servidor al abrir o recargar la app.
  - **«¿Sigues en clase?»**: pasadas 3 h desde el inicio, el indicador lo pregunta con la hora de inicio y el tiempo
    que lleva. «Sigo en clase» lo devuelve a la normalidad otras 3 h, también tras recargar. La clase no se cierra sola.
  - **Hoja «Título y nota»** para cambiarlos después, lista para que la abran la pantalla de la clase en curso
    (reinalx/spa-lessoner#6) y el detalle de una clase pasada (reinalx/spa-lessoner#8).
  - Nombre por defecto de una clase sin título: «Clase del mar 13 oct», calculado en la interfaz.
- Ruta `/clases/en-curso` preparada para «Ver clase», con la pantalla provisional «Muy pronto» hasta #6.
- `Dialog` en `shared/ui`: diálogo centrado de confirmación, que también usará la confirmación de finalizar (#7).
- Contrato sincronizado (`npm run api:sync`) y handlers de MSW de `class-sessions`.

## Capabilities

### New Capabilities
- `class-sessions`: empezar una clase, indicador de la clase en curso, aviso «¿Sigues en clase?», gestión de «ya hay
  una clase en curso» y edición del título y la nota.

### Modified Capabilities
<!-- Ninguna: no hay specs previas en openspec/specs/. -->

## Impact

- **Código**: `src/features/class-sessions/` (api, model, hooks, components, testing e `index.ts`),
  `src/app/router.tsx` (el indicador en el hueco `activeSession` de `AppLayout` y la ruta `/clases/en-curso`),
  `src/shared/ui` (`Dialog` y un aviso en línea) y `src/shared/api` (`openapi.yml` y `schema.d.ts`).
- **API**: `POST /api/class-sessions`, `GET /api/class-sessions/active` y `PATCH /api/class-sessions/{id}`, tal como
  los define reinalx/mic-lessoner#15.
- **Tests**: los que montan el layout (`AppLayout.test.tsx`, `router.test.tsx`) necesitan un handler de
  `GET /api/class-sessions/active`, porque MSW falla ante peticiones sin handler.
- **Dependencias**: se apila sobre la PR de reinalx/spa-lessoner#4 (`feat/4-acceso-sesion`), que trae el layout, la
  protección de rutas y el CSRF. El contrato se sincroniza desde la rama de reinalx/mic-lessoner#15 y, mientras el
  backend no esté, se trabaja contra MSW.

## Fuera de alcance

- La pantalla de la clase en curso y su menú «Editar título y nota» (reinalx/spa-lessoner#6): aquí solo se prepara
  la ruta de «Ver clase» y se exporta la hoja de edición.
- Los contadores «0 errores · 0 mejoras» del indicador: dependen de asociar entradas a la clase (#18) y llegan con #6.
- Finalizar una clase y su confirmación (reinalx/spa-lessoner#7), incluido el botón «Finalizar» del aviso «¿Sigues en
  clase?», que abre esa confirmación. «Finalizarla y empezar otra» sí está aquí, porque lo resuelve el mismo `POST`.
- Listado y detalle de clases pasadas (reinalx/spa-lessoner#8).
- Cambios de contrato: si hiciera falta alguno, va primero en reinalx/mic-lessoner#15.
