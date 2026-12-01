## 1. Tokens y utilidades

- [x] 1.1 Tokens de curva y duración en `tokens.css`, y el hook `usePresence(open, exitMs)` en `shared/ui`, con test: mantiene montado durante la salida y desmonta después.
- [x] 1.2 Clase `.pendingPulse` en `motion.module.css`, oculta con movimiento reducido. Verificar en el navegador que varias marcas laten a la vez (`H127-Registros-movil`).

## 2. Hojas y diálogos

- [x] 2.1 `Sheet`: entrada con `@starting-style` desde abajo en 300 ms con `--ease-drawer`, salida con `data-closing` y `transitionend` (tope de 250 ms), y fundido del velo. `useSwipeToClose` con la misma curva al soltar. Tests: `close()` se llama tras la salida, y con movimiento reducido al momento.
- [x] 2.2 Diálogos centrados: escala de 0,97 a 1 con fundido en 180 ms y salida en 150 ms, más `data-instant` cuando «Nueva entrada» se abre con N. Test: abrir con N añade `data-instant`.

## 3. Desplegables

- [x] 3.1 `Popover` y `Menu` con `usePresence`, `transform-origin` según su alineación, 150 ms de entrada y 120 ms de salida. Verificar con el desplegable «Etiquetas» que crece desde el chip.

## 4. Pulsación y hover

- [x] 4.1 `:active` con escala 0,97 y hover con puntero fino en `Button`, `Chip`, las filas de `EntryLogTable`, las tarjetas y la navegación de `AppLayout`. Verificar con ratón en escritorio y a 390 px (emulación táctil) que el hover no se queda marcado.

## 5. Despliegue y lista

- [x] 5.1 Despliegue de la explicación y las etiquetas con `grid-template-rows` en 200 ms en la hoja, el diálogo y el formulario fijo. Verificar que el pie baja con el contenido, sin salto.
- [x] 5.2 Entrada nueva con `@starting-style`, y salida al eliminar: `data-leaving` durante 200 ms en `useDeleteEntry`, compatible con «Deshacer». Tests con temporizadores falsos: la entrada sigue en el DOM durante 200 ms, y «Deshacer» dentro de ese tiempo la conserva.

## 6. Detalle de escritorio

- [x] 6.1 Vista dividida desde 1200 px: grid `minmax(0, 1fr) 420px` en `EntriesPage` y `EntryLogTable` en modo `compact` (Fecha con el tipo y la marca, Lo que dije, Cómo se dice). Tests de «Vista dividida» y «Cerrar con Esc», con todas las columnas de vuelta (`H127-Detalle-escritorio`).
- [x] 6.2 Entre 900 y 1199 px: panel `fixed` con velo que cierra al hacer clic, entrada desde la derecha en 220 ms y salida en 160 ms. Test del escenario «Pantalla mediana».

## 7. Cierre

- [x] 7.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde. Comprobar a 390 px y en escritorio, también con `prefers-reduced-motion`.
