## 1. Buscador en la barra

- [ ] 1.1 Quitar el `SearchField` de la `headerAction` de «Registros» en `router.tsx` y montarlo como primer hijo de `EntryFilterBar`. Verificar con un test que a 1280 px el campo «Buscar en mis entradas» está dentro del grupo «Filtros» y que `/` sigue enfocándolo.
- [ ] 1.2 Variante `desktop` de `SearchField`: píldora de 40 px, placeholder «Buscar frases y explicaciones» y `title="Buscar (/)"`, sin `<kbd>`. Test: no hay `<kbd>` en el buscador (`H127-Registros-escritorio`).

## 2. Chips

- [ ] 2.1 `desktopChipLabel` en `entryFilterLabels.ts`, con tests de cada filtro y de etiquetas con 1 y con 2.
- [ ] 2.2 `MenuChip` con la etiqueta «nombre · valor» y el estilo activo (marker-soft y borde de tinta) con tokens. Test: el chip dice «Etiquetas · 2» y su nombre accesible es ese texto.

## 3. Menús

- [ ] 3.1 `SingleChoiceMenu` para Periodo, Tipo y Clase: `menuitemradio`, check a la derecha, cierre al elegir y foco de vuelta al chip, salvo «Personalizado». Tests de Tipo y de Personalizado.
- [ ] 3.2 `MultiChoiceMenu` para Etiquetas: casillas nativas, se queda abierto, pie «Con cualquiera de ellas» y «Limpiar», scroll interno con el pie fijo. Tests: marcar dos deja el menú abierto, y «Limpiar» desmarca todo (`H127-MenuEtiquetas-escritorio`).

## 4. Contador y «Quitar filtros»

- [ ] 4.1 Hueco final reservado (`margin-left: auto` y `min-width`), con «Quitar filtros» en tinta subrayada. Verificar en el navegador que ningún chip se mueve al activar el primer filtro, y quitar los colores sueltos del CSS.

## 5. Panel móvil

- [ ] 5.1 `EntryFiltersSheet`: «Quitar filtros» solo con algo marcado, y «Con cualquiera de ellas» bajo las etiquetas. Tests a 390 px: no se ve sin marcas, y aparece al marcar «Este mes».

## 6. Cierre

- [ ] 6.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde. Comprobar a 390 px y en escritorio, y con teclado: Tab, Escape y el foco de vuelta al chip.
