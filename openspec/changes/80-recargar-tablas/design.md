## Context

Los listados son consultas de TanStack Query: `useEntryList` y `useClassSessionList` son infinitas y `usePendingEntries` trae todas las páginas. `refetch()` vuelve a pedir las páginas cargadas, conserva los datos mientras tanto y no pasa por los esqueletos, que solo salen con `!data`.

## Goals / Non-Goals

**Goals:** recargar sin perder contexto, con una sola pieza reutilizable para el botón y otra para el gesto.

**Non-Goals:** recarga automática por tiempo; recargar el detalle o las métricas.

## Decisions

- **`useRefresh(refetch)`** en `shared/ui` devuelve `{ refresh, refreshing }`. Lleva un estado propio en vez de `isRefetching`: así el icono no gira con las recargas en segundo plano, por ejemplo al volver a la pestaña. Mantiene `refreshing` al menos 500 ms.
- **`RefreshButton`.** Un botón de icono redondo de 40 px, con el borde de los chips de la barra. Muestra el tooltip «Recargar» o «Recargando…», lleva `aria-busy` y el icono gira con `animation: rotate` lineal, que se quita con `prefers-reduced-motion`.
- **`PullToRefresh`** envuelve la lista en el móvil.
  - Escucha `touchstart`, `touchmove` y `touchend` en `window`. Solo arranca si `scrollY === 0`, hay un dedo y el toque no está dentro de un `<dialog>`.
  - Mueve la lista y el indicador escribiendo `transform` directamente, sin estado de React en cada movimiento. El tirón se amortigua a la mitad, con un máximo de 96 px.
  - Al soltar a partir de 64 px, deja la lista a 56 px con el indicador girando hasta que termina `refresh` y luego vuelve con `--ease-drawer`.
  - Mientras está montado, pone `overscroll-behavior-y: contain` en `<html>`, para que el navegador no haga su recarga nativa.
- **Dónde va el botón.**
  - En «Registros», `EntryFilterBar` recibe un hueco `refresh` al final.
  - En «Clases», el título está en la cabecera del layout: la ruta declara `headerAction: <ClassSessionsRefresh />`, que solo se pinta en escritorio.
  - En «Pendientes», va en la fila del título, junto a «Completarlas todas».

## Risks / Trade-offs

- [En iOS, Safari tiene rebote al llegar arriba.] → `overscroll-behavior-y: contain` lo evita desde Safari 16; si no lo hubiera, el gesto sigue funcionando sobre el rebote.
- [`refetch` en una consulta infinita pide todas las páginas cargadas.] → Es lo esperado: sin eso, las entradas de páginas siguientes quedarían viejas.
