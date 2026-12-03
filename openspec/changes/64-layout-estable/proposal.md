## Why

La revisión visual del 30-11-2026 midió varios saltos que hacen que la app se sienta inestable:
- En escritorio, el menú lateral baja 6 px solo en «Registros» y se va con el scroll, así que «Cerrar sesión» queda fuera de la vista.
- Al filtrar, la tabla se vacía y se llena de esqueletos, y sus columnas cambian de ancho.
- El contador enseña el total anterior mientras carga.
- En escritorio, el esqueleto de «Clases» no se parece a su tabla.
- La pantalla de arranque retiene 1,3 s aunque la sesión ya haya llegado.

- Issue: reinalx/spa-lessoner#64 (tarea técnica, sin historia de usuario).
- Diseño: reinalx/mic-lessoner#127, mesas `H127-Filtrando-escritorio` y `H127-Registros-escritorio`.

## What Changes

- **Menú lateral fijo en escritorio**: ocupa el alto de la ventana, no se mueve al desplazar el contenido y está en la misma posición en todas las secciones.
- **Al cambiar un filtro**:
  - el listado anterior se queda atenuado, con una barra fina de progreso, en vez de cambiarse por esqueletos;
  - el contador dice «Filtrando…» en vez del total anterior.
- **Tabla de «Registros» con columnas de ancho estable** entre la carga, los datos y los cambios de filtro.
- **Esqueleto de «Clases» en escritorio** con la forma de su tabla.
- **Ancho en pantallas grandes**: el contenido llena la zona de contenido hasta 1600 px y, por encima, se centra. Hasta ahora se quedaba en 1120 px pegado a la izquierda, y a 2560 px dejaba vacía media pantalla.
- **Pantalla de arranque** solo si la comprobación de la sesión tarda más de 300 ms. Cuando aparece, se ve al menos 600 ms y no espera a que termine la animación. **Cambia** el requisito de reinalx/mic-lessoner#9, que la retenía 1,3 s.

## Capabilities

### New Capabilities
- `layout`: el marco común de las pantallas privadas; aquí, el menú lateral de escritorio.

### Modified Capabilities
- `auth`: «Pantalla de arranque animada» deja de retener la pantalla 1,3 s.
- `entries`: nuevos requisitos para cambiar de filtro sin vaciar el listado y para las columnas estables de la tabla.
- `class-sessions`: «Estados del listado» usa en escritorio un esqueleto con la forma de la tabla.

## Fuera de alcance

- Cualquier animación nueva: va en reinalx/spa-lessoner#67.
- El rediseño de la barra de filtros y del buscador: va en reinalx/spa-lessoner#65.
- Lo que muestra el menú lateral (botones, contador de pendientes): va en reinalx/spa-lessoner#68.

## Impact

- `src/app/layout/AppLayout.tsx` y `AppLayout.module.css`: menú lateral en su propia columna fija.
- `src/features/entries/hooks/useEntryList.ts`, `pages/EntriesPage.tsx`, `components/EntryFilterBar.tsx`, `components/ActiveFilters.tsx`, `components/EntryLogTable.tsx` y su CSS.
- `src/features/class-sessions/components/ClassSessionSkeletons.tsx` y `pages/ClassSessionsPage.tsx`.
- `src/shared/ui/splash.ts`, `SplashScreen.tsx` y `src/features/auth/components/SessionBoundary.tsx`.
- Sin cambios de API.
