## Why

«Etiquetas» ocupa un hueco de la navegación principal para algo que se usa poco, y la épica de repaso con tests
necesita ese hueco y un sitio donde reunir la configuración de la app. Esta subtarea crea «Ajustes», lleva allí la
gestión de etiquetas con una lista más compacta y deja la navegación con lo que se usa a diario.

- Issue: reinalx/spa-lessoner#95.
- Historia: reinalx/mic-lessoner#144 «Gestionar mis etiquetas desde Ajustes» (épica reinalx/mic-lessoner#143), con
  su propuesta funcional acordada.
- Diseño: reinalx/mic-lessoner#145, página [#144 Etiquetas en Ajustes](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h144),
  mesas `H144-Menu-movil`, `H144-Ajustes-movil`, `H144-Etiquetas-movil` (con `H144-EtiquetasCargando-movil`,
  `H144-EtiquetasVacia-movil` y `H144-EtiquetasError-movil`), `H144-Ajustes-escritorio` y `H144-Etiquetas-escritorio`.

## What Changes

- **Navegación sin «Etiquetas»**: la barra inferior del móvil y el menú lateral de escritorio quedan con *Registros ·
  Clases · Métricas*.
- **«Ajustes» en el menú de la cuenta**, encima de «Cerrar sesión»: en el móvil, en «Más opciones» (también en la
  pantalla de una clase), separado de «Cerrar sesión» por una línea; en escritorio, al pie del menú lateral, marcado
  cuando se está dentro de Ajustes.
- **Pantalla «Ajustes»** (`/ajustes`): apartados agrupados por secciones, sin datos que cargar. De momento, la sección
  «Registros» con el apartado «Etiquetas» (icono, «Crea, renombra y elimina tus etiquetas» y flecha). Se construye a
  partir de una lista de secciones y apartados, para que añadir uno no obligue a rediseñarla.
- **«Etiquetas» bajo Ajustes** (`/ajustes/etiquetas`), con lo mismo que hoy (lista, crear, recuperar, renombrar y
  eliminar) pero en una lista densa: filas de 44 px (40 px en escritorio) con el nombre y solo el número de entradas,
  el total bajo el título y una nota al pie. Las hojas y diálogos de la #48 no cambian.
- **Volver**: desde Etiquetas a Ajustes, y desde Ajustes a la pantalla desde la que se abrió (Registros si se entró
  directamente). En el móvil, Ajustes y Etiquetas son subpantallas a pantalla completa, sin barra inferior ni botón
  flotante; en escritorio se ven con el menú lateral y un ancho máximo de 640 px.
- **Redirección**: `/etiquetas` lleva a `/ajustes/etiquetas` sin dejar la dirección antigua en el historial.
- **Movimiento** como en la #127: pulsación a escala 0,97 en botones, filas que se oscurecen al tocarlas, el menú
  «⋯» que crece desde su botón y, con movimiento reducido, nada de escalas.
- Se actualizan los tests que navegaban a Etiquetas desde la navegación principal o abrían `/etiquetas`.

Fuera de alcance:
- Nuevas opciones de configuración (idioma, ajustes de los tests…) y el apartado «Tests» de la navegación (historia
  reinalx/mic-lessoner#146).
- Cambios en las reglas de las etiquetas, en sus hojas y diálogos o en el contrato de la API: se reutilizan
  `GET /api/tags`, `GET /api/tags/deleted`, `POST /api/tags`, `PATCH /api/tags/{tagId}` y `DELETE /api/tags/{tagId}`
  tal como están. No hay subtarea de backend.

## Capabilities

### New Capabilities
- `settings`: la pantalla «Ajustes», cómo se entra, sus secciones y apartados y cómo se sale de ella.

### Modified Capabilities
- `layout`: la navegación principal queda con tres secciones y el menú de la cuenta incluye «Ajustes».
- `tags`: la pantalla «Etiquetas» pasa a `/ajustes/etiquetas` con una lista compacta y vuelta a Ajustes.
- `auth`: «Cerrar sesión» comparte el menú de la cuenta con «Ajustes», debajo de él, y el foco del menú «Más
  opciones» empieza en «Ajustes».
- `entries`: el acceso para añadir deja de listar «Etiquetas» como sección principal y las subpantallas de Ajustes, en
  el móvil, no muestran el botón flotante.

## Impact

- `src/app/router.tsx`: rutas `/ajustes` y `/ajustes/etiquetas`, redirección de `/etiquetas` y menú de la cuenta de
  las pantallas de clase.
- `src/app/layout/` (`navigation.ts`, `AppLayout.tsx`, `AppLayout.module.css`, `routeHandle.ts`): navegación de tres
  secciones, «Ajustes» en el menú «Más opciones» y al pie del menú lateral; sale `floatingEntryAction`, que solo usaba
  Etiquetas.
- Nueva feature `src/features/settings` (pantalla, menú de la cuenta, vuelta atrás) y su fila en
  `src/features/README.md`.
- `src/features/tags`: `TagsPage` con cabecera propia, `TagsList` compacta; `NewTagButton` deja de exportarse.
- `src/shared/ui`: icono `settings`, separador de menú y pulsación sin escala con movimiento reducido.
- Tests: `AppLayout.test.tsx`, `router.test.tsx`, `manageTags.test.tsx` y `TagsPage.test.tsx`.
- Sin cambios en la API ni en `openapi.yml`/`schema.d.ts`.
