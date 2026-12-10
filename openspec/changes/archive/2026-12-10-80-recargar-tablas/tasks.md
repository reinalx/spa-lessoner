## 1. Piezas compartidas

- [x] 1.1 Icono `refresh` y `useRefresh(refetch)` con un mínimo de 500 ms. Test con temporizadores falsos: `refreshing` sigue en `true` hasta los 500 ms aunque `refetch` termine antes.
- [x] 1.2 `RefreshButton`: tooltip, `aria-busy` y giro sin movimiento reducido. Test de clic y de `aria-busy`.
- [x] 1.3 `PullToRefresh`: gesto con umbral de 64 px, solo arriba del todo, fuera de diálogos y con `overscroll-behavior-y: contain`. Tests con eventos táctiles: recarga a 160 px, no recarga a 40 px ni con la lista desplazada.

## 2. Pantallas

- [x] 2.1 «Registros»: `RefreshButton` al final de `EntryFilterBar` en escritorio y `PullToRefresh` en el móvil. Test de integración con MSW: con «Mejora» activo, «Recargar» repite la petición con `type=IMPROVEMENT` sin esqueletos.
- [x] 2.2 «Clases»: `ClassSessionsRefresh` como `headerAction` de la ruta y `PullToRefresh` en el móvil. Test: «Recargar» repite la petición de clases.
- [x] 2.3 «Pendientes»: botón en la fila del título y `PullToRefresh` en el móvil. Test: «Recargar» repite la petición de pendientes.

## 3. Cierre

- [x] 3.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde, y comprobación a 390 px y en escritorio con los tableros `H127-RecargarRegistros-escritorio` y `H127-TirarRecargar-movil`.
