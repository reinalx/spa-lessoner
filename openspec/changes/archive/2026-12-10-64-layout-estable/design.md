## Context

Lo que hoy provoca cada salto:
- **Menú lateral.** `AppLayout.module.css` coloca marca, acción, navegación, sesión y «Cerrar sesión» en filas del mismo grid que `main`. La fila `brand topbar` crece con el buscador de 44 px (70 → 76 px), y la fila `1fr` de la sesión crece con la lista, así que la tarjeta y «Cerrar sesión» acaban al final de la página.
- **Tabla al filtrar.** `useEntryList` solo conserva `placeholderData` cuando el cambio es de búsqueda (`differOnlyInSearch`). Al cambiar un filtro no hay datos y `EntriesPage` pinta los esqueletos.
- **Contador.** `useLastDefined(total)` enseña el número de la consulta anterior mientras llega la nueva.
- **Columnas.** La tabla usa `table-layout: auto` con `min-width: 820px`, así que el ancho depende del contenido.
- **Ancho del contenido.** Un token `--content-max-width: 1600px` sustituye los `max-width: 1120px` de las páginas, con `width: 100%` y `margin-inline: auto`. A 1600 px, cada columna de frases mide unos 570 px (unos 70 caracteres en Literata a 15 px), el límite para leer cómodo. La vista dividida usa `calc(var(--content-max-width) + var(--detail-panel-width))`.
  - Alternativa descartada: centrar a 1120 px. Quita la asimetría, pero a 2560 px deja dos franjas vacías y las frases siguen apretadas.
  - Alternativa descartada: el detalle siempre visible en pantallas anchas. Llena el espacio con un panel vacío hasta que se elige una entrada.
- **Esqueleto de «Clases».** `ClassSessionSkeletons` solo tiene tarjetas.
- **Arranque.** `useSplashAnimationPending` retiene `SPLASH_ANIMATION_MS` (1300 ms) siempre que la sesión no estuviera en caché.

## Goals / Non-Goals

**Goals:**
- Que nada cambie de posición al navegar, filtrar o cargar.

**Non-Goals:**
- Animar la transición entre resultados (es reinalx/spa-lessoner#67): aquí solo se atenúa.
- Cambiar qué hay en el menú lateral (es reinalx/spa-lessoner#68).

## Decisions

- **Menú lateral en su propia columna.** Un contenedor con `position: sticky; top: 0; height: 100dvh; overflow-y: auto`, organizado en flex columna (marca, acción, navegación, sesión con `margin-top: auto` y cierre de sesión). Así no comparte filas con `main` y la cabecera de cada pantalla ya no le afecta. El grid de escritorio queda en dos columnas (`sidebar | main`) y el de móvil no cambia.
  - Alternativa descartada: fijar una altura a la fila de la cabecera. Arregla los 6 px, pero no el scroll.
- **Conservar siempre los datos al filtrar.** `placeholderData: keepPreviousData` para cualquier cambio de criterio. `isPlaceholderData` decide si el listado se atenúa (`opacity: .5`, `aria-busy`) y si sale la barra de progreso.
  - La barra de progreso es un elemento de 2 px, indeterminado, solo con `transform`.
  - Los esqueletos quedan para `!data`. La búsqueda ya funcionaba así y no cambia.
- **Contador.** Si `isPlaceholderData`, el contador dice «Filtrando…». Desaparece `useLastDefined` para este uso.
- **Columnas.** `table-layout: fixed` con `<colgroup>`: Fecha 120 px, Tipo 88 px, Etiquetas 200 px, acciones 56 px, y el resto repartido. Es la misma tabla para el esqueleto y los datos.
- **Esqueleto de «Clases».** Una variante de tabla que reutiliza las cabeceras de `ClassSessionTable`, elegida con `DESKTOP_QUERY` como hace `EntriesPage`.
- **Arranque.** `useSplashAnimationPending` se sustituye por un retardo de aparición de 300 ms y un mínimo visible de 600 ms. No se espera a la animación.
  - Con movimiento reducido no hay animación, pero se mantienen el retardo y el mínimo, para que no haya parpadeo.

## Risks / Trade-offs

- [Con el listado anterior atenuado, un clic puede abrir una entrada que no está en el resultado nuevo.] → Mientras `isPlaceholderData`, las filas no responden a clics (`pointer-events: none` en el contenedor atenuado).
- [Con `keepPreviousData` en una consulta infinita, se pueden ver varias páginas antiguas.] → Aceptable: se sustituyen enteras al llegar la primera página nueva.
- [`100dvh` en navegadores antiguos.] → Fallback a `100vh` en la misma regla.
