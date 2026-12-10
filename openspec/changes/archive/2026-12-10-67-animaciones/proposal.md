## Why

La interfaz apenas responde al usarla: hay 5 reglas `:hover` en toda la SPA y ninguna `:active`. Las hojas, los diálogos y el panel de detalle aparecen y desaparecen de golpe, los desplegables crecen desde su centro y no desde el chip, y las entradas aparecen o se van de la lista sin transición. En escritorio, además, el panel de detalle tapa columnas de la tabla.

- Issue: reinalx/spa-lessoner#67 (tarea técnica, sin historia de usuario).
- Diseño: reinalx/mic-lessoner#127, mesas `H127-Detalle-escritorio` y `H127-Registros-movil`, y las notas de movimiento del comentario de decisiones.

## What Changes

- **Hojas inferiores**: entran desde abajo y salen hacia abajo, y el velo aparece y desaparece con un fundido.
- **Diálogos centrados**: aparecen con una escala pequeña y un fundido. «Nueva entrada» abierta con la tecla N no se anima, o como mucho hace un fundido muy breve.
- **Desplegables y menús**: crecen desde el elemento que los abre y salen más rápido de lo que entran.
- **Respuesta al pulsar y al pasar el puntero**: escala 0,97 al pulsar y, solo con puntero fino, un cambio de fondo al pasar.
- **Despliegue de «Explicación y etiquetas»** con transición de altura, sin salto.
- **Lista**: la entrada nueva aparece con un fundido y la eliminada se pliega.
- **Latido del punto ámbar de pendiente**: sincronizado, cada 4 s.
- **Panel de detalle de escritorio**:
  - desde 1200 px, vista dividida: la tabla se estrecha a tres columnas y no queda tapada;
  - entre 900 y 1199 px, el panel va encima, con fondo atenuado;
  - en los dos casos, entra desde la derecha.
- **Tokens de movimiento**: un `--ease-out` más marcado y un `--ease-drawer`.
- **Movimiento reducido**: sin desplazamientos, escalas ni latidos.

## Capabilities

### New Capabilities
- `motion`: cómo se mueven las piezas comunes de la interfaz (hojas, diálogos, desplegables, pulsación, listas y marcas) y qué pasa con el movimiento reducido.

### Modified Capabilities
- `entries`: «Abrir el detalle de una entrada» (vista dividida y superposición con fondo atenuado).

## Fuera de alcance

- La pantalla de arranque: va en reinalx/spa-lessoner#64.
- Atenuar el listado al filtrar: va en reinalx/spa-lessoner#64, sin animación.
- Añadir el punto ámbar a las tarjetas: va en reinalx/spa-lessoner#68. Aquí solo se define su latido.
- Las animaciones del acceso: siguen como en `auth` («Animaciones sobrias»).

## Impact

- `src/shared/ui/tokens.css`, `base.css`, `motion.module.css`, `Sheet.tsx` y su CSS, `Dialog`, `Popover` y su CSS, `Menu.module.css`, `Button.module.css` y `Chip.module.css`.
- `src/features/entries`: `EntryDetail.module.css`, `EntriesPage.tsx` (vista dividida), `EntryLogTable` (columnas en vista dividida), `EntryList` (entrar y salir), `EntryPhraseFields` (despliegue) y `useDeleteEntry`.
- `src/app/layout/AppLayout.module.css` (estados de la navegación).
- Sin cambios de API.
