## Context

- El buscador de escritorio se monta como `headerAction` de la ruta de «Registros», en `router.tsx`. Por eso `AppLayout` lo coloca a la derecha del título, con `justify-content: space-between`.
- `EntryFilterBar` pinta los chips con `MenuChip`. El chip activo enseña solo `FilterValue`, y el nombre queda oculto para lectores de pantalla.
- `FilterMenu` usa `MenuOption` (botones con `aria-pressed`) tanto para la selección única como para la múltiple. Solo Periodo y Tipo cierran al elegir.
- El contador y «Quitar filtros» se añaden al final de la fila al haber filtros activos.

## Goals / Non-Goals

**Goals:**
- Una sola barra de búsqueda y filtros, con patrones distintos para la selección única y la múltiple.

**Non-Goals:**
- Atenuar el listado o el contador «Filtrando…» (reinalx/spa-lessoner#64).
- El movimiento de los desplegables (reinalx/spa-lessoner#67).

## Decisions

- **El buscador entra en `EntryFilterBar`.** Se quita la `headerAction` de la ruta de «Registros» en escritorio y la barra recibe el `SearchField` como primer hijo, en su variante `desktop`, que pasa a ser píldora de 40 px con la pista `/` en el `title`. La búsqueda de móvil (`EntrySearchBar`) no cambia.
  - Alternativa descartada: mover los filtros a la cabecera. Mezcla el título con controles y en pantallas medianas se rompería en dos líneas igualmente.
- **Etiqueta del chip.** Una función `desktopChipLabel(key, filters)` en `entryFilterLabels.ts` devuelve «<nombre> · <valor>». Para etiquetas, el valor es el nombre si hay una y el número si hay varias. `aria-labelledby` deja de partir el nombre en un `span` oculto: el texto visible ya lo dice todo. `FilterValue` y el valor de los chips del móvil no cambian.
- **Dos tipos de menú.**
  - `SingleChoiceMenu`: botones con `role="menuitemradio"` y `aria-checked`, check a la derecha. Cierra al elegir y devuelve el foco al chip, salvo «Personalizado».
  - `MultiChoiceMenu`: `<label>` con `<input type="checkbox">` nativo (`accent-color: var(--color-ink)`) y un pie con «Con cualquiera de ellas» y «Limpiar».
  - Se elige el nativo para la casilla porque da gratis el teclado (Espacio) y el anuncio de estado.
- **Hueco del contador.** Un contenedor final con `margin-left: auto` y `min-width` fija, presente siempre y vacío sin filtros. Así no hay reflujo al aparecer el contador.
- **Estilos.** El chip activo usa `--color-marker-soft` y un borde de `--color-ink`, la opción elegida `--color-marker-soft`, y «Quitar filtros» tinta subrayada. Se eliminan `#fff6cc`, `#e2e4e9` y `#1d4ed8`.
- **Panel móvil.** `EntryFiltersSheet` muestra «Quitar filtros» solo si `activeFilters(draft).length > 0`. La ayuda de etiquetas pasa a «Con cualquiera de ellas», bajo los chips.

## Risks / Trade-offs

- [Con 12 o más etiquetas, el desplegable de casillas crece.] → `max-height: min(340px, 60dvh)` con scroll interno y el pie fijo.
- [Quitar el buscador de la cabecera afecta a otras rutas que usen `headerAction`.] → Solo se cambia la de «Registros». La ruta de la clase en curso conserva la suya.
