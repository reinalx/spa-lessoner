## Why

En escritorio, el buscador queda en la esquina superior derecha, separado de los filtros por todo el ancho de la pantalla. El chip activo enseña solo el valor («Gramática»), pierde el nombre del filtro y su relleno negro pesa como «Nueva entrada». Además, el menú de etiquetas es de selección múltiple pero se ve igual que los de selección única, y el contador y «Quitar filtros» empujan los chips al aparecer.

- Issue: reinalx/spa-lessoner#65 (tarea técnica, sin historia de usuario).
- Diseño: reinalx/mic-lessoner#127, mesas `H127-Registros-escritorio` y `H127-MenuEtiquetas-escritorio`.

## What Changes

- **El buscador pasa a la barra de filtros**, a la izquierda de los chips, con su misma altura y forma de píldora. El atajo `/` solo se indica en el tooltip.
- **Chip activo con nombre y valor**: «Periodo · Este mes», «Etiquetas · Gramática» o «Etiquetas · 2». Lleva fondo amarillo suave y borde de tinta.
- **Menús de selección única** (Periodo, Tipo y Clase): check a la derecha y se cierran al elegir.
- **Menú de Etiquetas**: casillas, se queda abierto mientras eliges y lleva al pie «Con cualquiera de ellas» y «Limpiar». Desaparece la frase de ayuda de arriba.
- **Contador y «Quitar filtros»** en un hueco reservado a la derecha, así que no desplazan los chips. «Quitar filtros» va en tinta subrayada.
- **Panel de filtros del móvil**: «Quitar filtros» solo se ve si hay algo marcado, y la ayuda de etiquetas pasa a «Con cualquiera de ellas» bajo los chips.
- **Colores de los tokens** en vez de los sueltos de `EntryFilterBar.module.css`.

## Capabilities

### New Capabilities
<!-- ninguna -->

### Modified Capabilities
- `entries`: «Filtros en escritorio», «Buscador en escritorio» y «Filtros en el móvil».

## Fuera de alcance

- La atenuación del listado y el contador «Filtrando…» al cambiar un filtro: van en reinalx/spa-lessoner#64.
- Las animaciones de los desplegables (origen y salida) y el hover de los chips: van en reinalx/spa-lessoner#67.
- El valor de los chips de filtros activos del móvil: sigue como ahora («Gramática +1»).

## Impact

- `src/features/entries/components/EntryFilterBar.tsx` y su CSS, `FilterValue.tsx`, `model/entryFilterLabels.ts`.
- `src/features/entries/components/SearchField.tsx` y `EntrySearchBar.tsx`, y `src/app/router.tsx` (el buscador deja la `headerAction` de la ruta).
- `src/features/entries/components/EntryFiltersSheet.tsx` y su CSS.
- Sin cambios de API.
