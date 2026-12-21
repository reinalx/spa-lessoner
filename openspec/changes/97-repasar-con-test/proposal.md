## Why

La historia [reinalx/mic-lessoner#149](https://github.com/reinalx/mic-lessoner/issues/149) «Repasar mis errores con un
test» (épica [#143](https://github.com/reinalx/mic-lessoner/issues/143), fase 1) es el repaso en sí: desde Tests,
«Empezar repaso» o «Continuar repaso» llevan a un test de hasta 20 preguntas sacadas de las frases del estudiante, que
se corrigen al momento. Esta subtarea, [reinalx/spa-lessoner#97](https://github.com/reinalx/spa-lessoner/issues/97),
construye esa pantalla en la feature `practice` que crea la #96 (change `96-apartado-tests`), sobre el contrato de la
`[BE]` [reinalx/mic-lessoner#151](https://github.com/reinalx/mic-lessoner/issues/151) (change `151-repasar-con-test`).

- Propuesta funcional acordada: último comentario `<!-- functional-brief: 149 -->` de la historia.
- Diseño aprobado en [#150](https://github.com/reinalx/mic-lessoner/issues/150) (`<!-- design: 150 -->`), página
  [#149 Repasar con un test](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h149) del canvas «Lessoner · Sistema
  visual». Mesas (prop `estado` y, en los fallos, `explicacion` corta o larga):
  - `H149-Elegir-movil` (`pregunta`, `acierto`, `fallo`, `mejora`) y sus variantes `H149-ElegirAcierto-movil`,
    `H149-ElegirFallo-movil`, `H149-ElegirFalloLargo-movil` y `H149-ElegirMejora-movil`;
  - `H149-Opciones-movil` (`pregunta`, `acierto`, `fallo`, `doshuecos`) y `H149-OpcionesAcierto-movil`,
    `H149-OpcionesFallo-movil`, `H149-OpcionesFalloLargo-movil` y `H149-OpcionesDosHuecos-movil`;
  - `H149-Escribir-movil` (`escribiendo`, `fallo`, `pista`, `solucion`, `errorguardar`) y `H149-EscribirFallo-movil`,
    `H149-EscribirPista-movil`, `H149-EscribirSolucion-movil`, `H149-EscribirSolucionLarga-movil` y
    `H149-EscribirErrorGuardar-movil`;
  - `H149-Salir-movil`;
  - `H149-Preparando-movil` (`preparando`, `error`) y `H149-PreparandoError-movil`;
  - escritorio: `H149-Pregunta-escritorio` (`opciones`, `escribir`, `fallo`), `H149-PreguntaEscribir-escritorio` y
    `H149-PreguntaFallo-escritorio`.

## What Changes

- **Preparar** (`/tests/repaso`): «Preparando tu repaso…» con la barra de tramos en ola mientras se prepara o se
  recupera el repaso a medias (`POST /api/practice/tests` con la zona del dispositivo); error con «Reintentar» y «Volver
  a Tests». Al tenerlo, pasa a `/tests/repaso/:id`.
- **Pantalla de pregunta** (`/tests/repaso/:id`), a pantalla completa y sin navegación: X, «3 de 20» y la barra de
  tramos (respondidas en negro, la actual en amarillo); chip «Error» o «Mejora»; y la pregunta:
  - **¿Cuál es correcta?** («¿Cuál suena más natural?» en una mejora): dos tarjetas grandes; tocar una responde;
  - **Completa la frase** con opciones: la frase con el hueco en su sitio y las opciones abajo; con dos huecos, en orden
    («Hueco 2 de 2»);
  - **Escribe lo que falta**: campo y «Comprobar» pegados encima del teclado (Intro también comprueba), con la frase
    visible arriba y lo escrito en el hueco.
- **Corrección al momento**, en un panel abajo:
  - acierto: «¡Bien!», «¡Eso es!» o «¡Perfecto!», la frase correcta con el cambio resaltado y una línea que se vacía en
    1 s; pasa sola a la siguiente y tocar adelanta;
  - fallo: «Respuesta incorrecta», la respuesta marcada, «Lo correcto», la explicación (con scroll si es larga) y «Siguiente»;
  - fallo escribiendo: «Respuesta incorrecta» con «Ver solución» y «Pedir pista»; la pista muestra las opciones, el chip «Con
    pista», el intento tachado y «Si aciertas con pista, la entrada se queda en su nivel.»; la solución, «La solución».
  El título «Respuesta incorrecta» de los paneles de fallo es un cambio de diseño posterior a las mesas (que dicen «No
  era esa» y «No es así») y vale para todos los tipos de pregunta y para escritorio.
- **Sin conexión al responder**: «No se ha guardado tu respuesta» con «Reintentar», sin avanzar ni perder lo escrito.
- **Salir**: la X abre la hoja «¿Salir del repaso?» con «Seguir más tarde» (vuelve a Tests), «Abandonar repaso» y
  «Seguir repasando».
- **Al terminar** la última pregunta, o al abandonar, se va al resultado del repaso (`/tests/repaso/:id/resultado`), que
  construye la #152; mientras tanto, esa ruta lleva a Tests.
- **Escritorio**: modo concentrado (columna de 640 px), «Salir» con Esc, atajos 1, 2 y 3 para elegir e Intro para
  comprobar y seguir, indicados con `kbd`; el panel de respuesta aparece en su sitio.
- **Movimiento** del diseño (pregunta nueva desde la derecha, panel y hoja con la curva de iOS, sin sacudida al fallar)
  y, con movimiento reducido, solo fundidos.

Fuera de alcance:
- La pantalla de resultado (#152), el historial y las entradas que se resisten (#155).
- Las reglas del repaso (qué entra, tipos de ejercicio, tolerancias, niveles): las decide el backend.
- Repetir las falladas, el modo difícil siempre y marcar el error a mano (fase 2).
- Cambios en el backend: el contrato es el de reinalx/mic-lessoner#151, tal cual.

Publicación: la #146 y la #149 se publican juntas; esta PR va apilada sobre la de la #96 y no se despliega sin ella.

## Capabilities

### New Capabilities
- `practice`: el repaso con un test en la SPA (preparar, preguntas, corrección, pista, salir y abandonar). La capacidad
  la abre el change `96-apartado-tests`; si ya está archivado al aplicar este, sus requisitos se añaden a
  `openspec/specs/practice/spec.md`.

### Modified Capabilities
<!-- Ninguna: la navegación, Tests y las entradas no cambian de comportamiento. -->

## Impact

- `src/shared/api/openapi.yml` y `schema.d.ts` regenerados con `npm run api:sync` desde la rama
  `feat/151-repasar-con-test` de `mic-lessoner` (o, mientras no exista, mocks de MSW del contrato del change de #151).
- `src/features/practice/`: `paths.ts`, `api/`, `hooks/`, `model/`, `components/`, `pages/`, `testing/` e `index.ts`.
- `src/app/router.tsx`: rutas del repaso fuera de `AppLayout`.
- `src/shared/ui`: `useKeyboardInset` (teclado del móvil) y, si hace falta, iconos nuevos en `Icon.tsx`.
- `index.html`: `interactive-widget=resizes-content` en el `viewport`.
