## Why

Para ver entradas apuntadas desde otro dispositivo hay que recargar la página entera, y eso vuelve a pasar por la pantalla de arranque y pierde el scroll. reinalx/spa-lessoner#80 pide recargar solo el listado.

## What Changes

- **Escritorio.** Un botón de icono redondo de 40 px, «Recargar», en:
  - «Registros», al final de la barra de filtros, a la derecha;
  - «Clases», a la derecha del título de la cabecera;
  - «Pendientes», a la derecha del título, junto a «Completarlas todas».
- **Móvil.** En esas tres pantallas, tirar hacia abajo desde arriba del todo recarga la lista. No hay botón.
- **Al recargar:**
  - el listado se queda como está, sin esqueletos;
  - el icono gira mientras dura, con un mínimo de 500 ms para que no parpadee;
  - se conservan los filtros, la búsqueda y las páginas ya cargadas.

## Capabilities

### New Capabilities

_Ninguna._

### Modified Capabilities

- `entries`: añade «Recargar el listado» («Registros» y «Pendientes»).
- `class-sessions`: añade «Recargar las clases».

## Impact

- `src/shared/ui`: `RefreshButton`, `PullToRefresh`, `useRefresh` y el icono `refresh`.
- **Registros:** `EntriesPage` y `EntryFilterBar`.
- **Pendientes:** `PendingEntriesPage`.
- **Clases:** `ClassSessionsPage` y una acción de cabecera en el router.
- Sin cambios de API.
