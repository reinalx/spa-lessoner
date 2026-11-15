## Why

La historia [reinalx/mic-lessoner#26](https://github.com/reinalx/mic-lessoner/issues/26) pide apuntar en segundos,
sobre todo desde el móvil y en plena clase, lo que se dijo mal y cómo se dice bien, guardar sin soltar el teclado y no
perder lo escrito si falla el guardado. Esta subtarea, [reinalx/spa-lessoner#9](https://github.com/reinalx/spa-lessoner/issues/9),
lo implementa en la SPA sobre el contrato de la `[BE]` [reinalx/mic-lessoner#28](https://github.com/reinalx/mic-lessoner/issues/28)
(change `28-registro-rapido`). El formulario que crea es el que reutilizarán las historias de sesiones
([#16](https://github.com/reinalx/mic-lessoner/issues/16), [#75](https://github.com/reinalx/mic-lessoner/issues/75)),
etiquetas ([#45](https://github.com/reinalx/mic-lessoner/issues/45)) y edición
([#35](https://github.com/reinalx/mic-lessoner/issues/35)).

- Diseño: el de la historia, [reinalx/mic-lessoner#27](https://github.com/reinalx/mic-lessoner/issues/27), aún no está
  hecho. El usuario ha decidido especificarla ya, porque varias historias de la épica de sesiones dependen de ella.
  Mientras tanto se apoya en el sistema visual base de [reinalx/mic-lessoner#7](https://github.com/reinalx/mic-lessoner/issues/7):
  [Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), mesas **«Móvil · Hoja inferior»**
  (patrón de formulario en hoja inferior) y **«Escritorio · Layout»** (menú lateral con «Nueva entrada» (atajo N),
  indicador de clase, búsqueda, filtros y tabla), más el botón flotante «Añadir» de **«Móvil · Inicio»**. Lo que el
  diseño de #27 aún tiene que decidir queda en las preguntas abiertas de design.md, sin bloquear el resto.

## What Changes

- Feature `entries` con el formulario de registro rápido:
  - «Lo que dije» y «Cómo se dice», obligatorias; «Explicación», opcional y plegada;
  - Intro en «Lo que dije» pasa a «Cómo se dice», e Intro en «Cómo se dice» guarda, con el teclado del móvil abierto;
  - si falta un campo obligatorio, se marca cuál y se lleva el foco a él, sin enviar y sin perder lo escrito;
  - al guardar, el formulario queda limpio, con el foco en «Lo que dije» y el aviso «Guardada. Ya puedes apuntar la
    siguiente.»;
  - si falla (sin conexión o error del servidor), lo escrito sigue en el formulario y además se guarda en el
    dispositivo, con «Reintentar»; el reintento usa la misma clave de idempotencia, así que no duplica la entrada.
- Hoja inferior «Nueva entrada» en móvil, que en escritorio (desde 900 px) es un diálogo centrado: es el `Sheet` que ya
  existe en `shared/ui`.
- Acceso para abrirla: el botón flotante «Añadir» en móvil y «Nueva entrada» al principio del menú lateral en
  escritorio, en el hueco `primaryAction` que el layout ya tiene. Ver la pregunta abierta 1 de design.md: solapa con
  [#32](https://github.com/reinalx/mic-lessoner/issues/32).
- Contrato sincronizado (`npm run api:sync` contra la rama de la `[BE]`): `openapi.yml` y `schema.d.ts` con
  `POST /api/entries`.
- Handlers de MSW tipados del contrato de entradas, para los tests y para trabajar sin backend.

## Capabilities

### New Capabilities
- `entries`: registro rápido de una entrada en la SPA: formulario, envío desde el teclado, validación, limpieza tras
  guardar, borrador local y reintento sin duplicados.

### Modified Capabilities
<!-- No hay specs previas en openspec/specs/. La capacidad `auth` llega con 4-acceso-sesion, aún sin archivar; aquí
     solo se aprovecha (cabecera CSRF y sesión terminada), sin cambiar sus requisitos. -->

## Impact

- `src/features/entries/` (nueva), `src/app/router.tsx` (pasa el acceso al `primaryAction` del layout),
  `src/shared/api/openapi.yml` y `schema.d.ts`, y quizá algún icono nuevo en `src/shared/ui/Icon.tsx`.
- Tests: `AppLayout.test.tsx` y `App.test.tsx` comprueban el acceso nuevo.
- **Dependencias entre PRs**: necesita la cabecera CSRF de `apiClient`, el manejo global de la sesión terminada y los
  `authHandlers` de la `[FE]` [reinalx/spa-lessoner#4](https://github.com/reinalx/spa-lessoner/issues/4) (PR #35, sin
  mergear), así que va apilada sobre `feat/4-acceso-sesion`. El contrato sale de la rama `feat/28-registro-rapido` de
  `mic-lessoner`; mientras el backend no esté, se trabaja contra los handlers de MSW.

## Fuera de alcance

- Elegir el tipo, error o mejora: [#29](https://github.com/reinalx/mic-lessoner/issues/29)
  ([reinalx/spa-lessoner#10](https://github.com/reinalx/spa-lessoner/issues/10)). Hasta entonces, todo es un error.
- Etiquetas: [#45](https://github.com/reinalx/mic-lessoner/issues/45). Campo «Clase» y entradas de la sesión activa:
  [#16](https://github.com/reinalx/mic-lessoner/issues/16) y [#75](https://github.com/reinalx/mic-lessoner/issues/75).
  El formulario fijo de escritorio de la clase en curso es de #16.
- Elegir la fecha, el atajo de teclado N y refrescar tabla, sesión y métricas al guardar:
  [#32](https://github.com/reinalx/mic-lessoner/issues/32) ([reinalx/spa-lessoner#11](https://github.com/reinalx/spa-lessoner/issues/11)).
- Ver la entrada guardada en una lista o con su distintivo «Pendiente»: aún no hay listados. La entrada queda pendiente
  en el backend (`pending`), y las listas de #16 y #38 la mostrarán.
- Editar o completar una entrada: [#35](https://github.com/reinalx/mic-lessoner/issues/35).
- Guardar sin conexión para enviarlo solo al volver la red (cola en segundo plano): el reintento es manual.
