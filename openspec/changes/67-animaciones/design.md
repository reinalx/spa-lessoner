## Context

- El movimiento actual se limita a:
  - `motion.module.css`, con `fadeIn` y `rise`;
  - `Popover`, con `popover-in` a 120 ms, sin `transform-origin` y sin salida;
  - el pulso de los esqueletos, el giro del spinner, el resaltado de la entrada nueva y el arrastre de `useSwipeToClose`.
- `Sheet` es un `<dialog>` con `showModal()` y `close()` directos, sin transición. El panel de detalle es `position: fixed` y tapa la tabla.
- `base.css` anula todas las duraciones con movimiento reducido.

## Goals / Non-Goals

**Goals:**
- Movimiento con propósito (orientar, confirmar o evitar saltos), corto y siempre interrumpible.

**Non-Goals:**
- Transiciones entre rutas o *view transitions* de página.
- Animaciones decorativas en listas, como entradas escalonadas o paralaje.

## Decisions

- **Tokens.**
  - `--ease-out: cubic-bezier(.23, 1, .32, 1)` y `--ease-drawer: cubic-bezier(.32, .72, 0, 1)`.
  - `--motion-press: 120ms`, `--motion-fast: 150ms`, `--motion-base: 200ms` y `--motion-sheet: 300ms`.
  - Solo se animan `transform` y `opacity`, salvo el despliegue de altura (`grid-template-rows`).
- **Transiciones CSS, no keyframes,** en todo lo que se puede interrumpir (hojas, diálogos, desplegables, pulsación), para que retomen desde donde están. La entrada se hace con `@starting-style`.
- **Salida de los `<dialog>`.** `Sheet` marca `data-closing`, espera `transitionend` (con un tope de 250 ms) y entonces llama a `dialog.close()`. Así funciona también donde no hay `transition-behavior: allow-discrete`. El velo usa `::backdrop` con su propia transición de opacidad.
- **Salida de los desplegables.** Un hook `usePresence(open, exitMs)` mantiene montado el panel durante la salida con `data-state="closed"`. `Popover` fija `transform-origin` según su alineación (`top left` o `top right`).
- **«Nueva entrada» con N.** El atajo abre el diálogo con `data-instant`, que anula la escala y deja un fundido de 120 ms.
- **Pulsación y hover.** Reglas comunes en `Button`, `Chip`, las filas y la navegación: `:active { transform: scale(.97) }` y `@media (hover: hover) and (pointer: fine) { :hover { … } }`.
- **Despliegue.** Un contenedor `grid` con `grid-template-rows: 0fr` → `1fr` en 200 ms y el hijo con `min-height: 0`.
- **Lista.**
  - Entrada: `@starting-style` en la tarjeta o fila nueva.
  - Salida: `useDeleteEntry` marca la entrada como saliente, espera 200 ms y entonces actualiza la caché. La fila tiene `data-leaving`, con su fundido y el pliegue de altura en un envoltorio `grid`.
- **Latido.** Una clase `.pendingPulse` en `motion.module.css`: un pseudo-elemento con `transform: scale(1 → 2.8)` y `opacity: .5 → 0` en 1,4 s, dentro de un ciclo de 4 s con `animation-delay` fijo. Al empezar todas a la vez, quedan sincronizadas. reinalx/spa-lessoner#68 la aplica a su punto.
- **Vista dividida.** `EntriesPage` pasa a un grid `minmax(0, 1fr) 420px` cuando hay detalle abierto y `min-width: 1200px`. El panel deja de ser `fixed` en ese caso y `EntryLogTable` recibe `compact` para pintar tres columnas. Entre 900 y 1199 px sigue `fixed`, con un velo que cierra al hacer clic.
- **Movimiento reducido.** Se mantiene la regla global de `base.css`, que deja todas las duraciones a cero: cumple el requisito. Además, `.pendingPulse` se oculta.

## Risks / Trade-offs

- [Retrasar 200 ms la actualización de la caché al eliminar puede chocar con «Deshacer».] → «Deshacer» cancela la salida si llega dentro de esos 200 ms. Los tests de eliminar usan temporizadores falsos.
- [`@starting-style` no existe en navegadores antiguos.] → Sin él, la pieza aparece sin animación, que es aceptable.
- [Cambiar a la vista dividida reorganiza la tabla.] → Es un cambio buscado: la tabla se estrecha al abrir el panel y vuelve a sus columnas al cerrarlo, sin animar el reflujo.
