## 1. Menú lateral fijo

- [ ] 1.1 Mover marca, acción, navegación, sesión y «Cerrar sesión» de `AppLayout` a un contenedor lateral sticky de `100dvh` con flex columna. Verificar con un test de `AppLayout` que siguen montados una sola vez, y a 1280 px que no se mueven al pasar de «Registros» a «Etiquetas» (`getBoundingClientRect` igual).
- [ ] 1.2 Comprobar a 1280 × 800 que con 60 entradas «Cerrar sesión» sigue a la vista al bajar hasta el final, y a 1280 × 560 que el menú se desplaza por dentro. Comprobar a 390 px que el layout móvil no cambia (`H127-Registros-escritorio`).

## 2. Filtrar sin vaciar el listado

- [ ] 2.1 `useEntryList` con `keepPreviousData` para cualquier cambio de criterio. Test con MSW: al cambiar un filtro, las entradas anteriores siguen en el DOM hasta la respuesta nueva.
- [ ] 2.2 `EntriesPage` y `EntryList`: con `isPlaceholderData`, el listado se atenúa y no responde a clics, con `aria-busy="true"` y la barra fina de progreso. Test: el contenedor tiene `aria-busy` y la barra, y no hay esqueletos.
- [ ] 2.3 Contador de `EntryFilterBar` y `ActiveFilters`: «Filtrando…» mientras `isPlaceholderData`, sin `useLastDefined`. Test: nunca se ve el total anterior.
- [ ] 2.4 Error al filtrar: se ve el aviso de error de «Registros». Test con MSW respondiendo 500.

## 3. Columnas estables

- [ ] 3.1 `EntryLogTable` con `table-layout: fixed` y `<colgroup>` (120 / 88 / reparto / reparto / 200 / 56 px), también en las filas esqueleto. Verificar en el navegador que las cabeceras no se mueven al pasar del esqueleto a los datos ni al filtrar.

## 4. Esqueleto de «Clases» en escritorio

- [ ] 4.1 Variante de tabla en `ClassSessionSkeletons`, usada desde 900 px en `ClassSessionsPage`. Test: a 1280 px se ven las cabeceras de la tabla durante la carga, y a 390 px, las tarjetas.

## 5. Pantalla de arranque

- [ ] 5.1 Sustituir `useSplashAnimationPending` por el retardo de 300 ms y el mínimo de 600 ms, y ajustar `SessionBoundary`. Tests con temporizadores falsos: a 150 ms no hay pantalla de arranque; con respuesta a 500 ms, aparece a 300 ms y se va a 900 ms; con 1,5 s se ve el indicador.
- [ ] 5.2 Actualizar los tests de arranque existentes y el setup (`src/shared/test/setup.ts`) a los nuevos tiempos.

## 6. Cierre

- [ ] 6.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde, y comprobación a 390 px y en escritorio sin desplazamientos al cambiar de sección, filtrar y cargar.
