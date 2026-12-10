## Why

La interfaz arrastra rasgos de plantilla que le quitan identidad y la cargan:
- atajos de teclado dibujados dentro de los botones;
- texto explicativo bajo casi todo;
- «Muy pronto» con jerga interna;
- navegación activa con barra lateral;
- etiquetas de colores arcoíris que compiten con el amarillo de la corrección;
- azules e índigos sueltos;
- pastillas por todas partes.

Además, en el móvil «Empezar clase» ocupa la primera pantalla de Registros, donde no tiene sentido.

- Issue: reinalx/spa-lessoner#68 (tarea técnica, sin historia de usuario).
- Diseño: reinalx/mic-lessoner#127, todas las mesas de la página #127, y «Componentes base», con las etiquetas neutras y la seleccionada.

## What Changes

- **Atajos solo en el tooltip**: N en «Nueva entrada», E en «Editar entrada», Esc y Ctrl+Enter al editar, y Supr en el menú. Ninguna tecla dibujada.
- **Etiquetas neutras** en todas partes. La seleccionada lleva fondo amarillo claro, borde de tinta y marca. El color de cada etiqueta sigue en el modelo, pero la SPA deja de usarlo. **Cambia** «Etiquetas con su color».
- **Pendientes**:
  - en la navegación de escritorio, un número ámbar que enlaza a «Pendientes», en vez del chip; con 0 no se ve nada;
  - en las tarjetas del móvil, un punto ámbar en vez de la pastilla «Pendiente»;
  - arriba de «Registros» en el móvil, una sola fila: «● N entradas por completar · Completar ›».
- **«Empezar clase»**:
  - en escritorio, un botón secundario bajo «Nueva entrada»;
  - en el móvil sale de las pantallas principales y pasa a «Clases», como botón arriba de la lista;
  - en el selector «¿De qué clase es?» del móvil, la opción **«Empezar una clase ahora»**: la clase se empieza al guardar la entrada, y si se cancela no se empieza nada.
- **Detalle**: títulos de bloque en caja normal, y los vacíos como acciones («+ Añadir explicación», «+ Añadir etiquetas»).
- **«Clases» en el móvil**: el resumen de cada clase como texto («5 errores · 2 pendientes») en vez de distintivos.
- **«Muy pronto»** en Métricas y Etiquetas: título, «Todavía no está disponible» y una frase de lo que habrá, sin tarjeta, icono ni jerga.
- **Navegación activa** solo con fondo; enlaces en tinta subrayada, y fuera los colores escritos a mano que no están en `tokens.css`.
- **Menos texto explicativo**: fuera el aviso de los 30 días del acceso y las descripciones de «Empezar clase».

## Capabilities

### New Capabilities
- `layout`: el marco común de las pantallas privadas; aquí, las secciones todavía no disponibles.

### Modified Capabilities
- `tags`: «Selector de etiquetas»; «Etiquetas con su color» se sustituye por «Etiquetas neutras».
- `entries`, requisitos modificados:
  - «Atajo de teclado para una entrada nueva», «Tarjeta de entrada» y «Registros en el móvil».
  - «Contador de pendientes en la navegación» y «Banda de pendientes en Registros».
  - «Eliminar desde el menú de una entrada».
  - «Lectura del detalle», «Entrada pendiente en el detalle» y «Editar en el sitio».
- `class-sessions`: «Empezar una clase desde las pantallas principales», «Selector «¿De qué clase es?»» y «Tarjeta de una clase en móvil».

## Fuera de alcance

- Quitar el color del modelo de etiquetas en el backend.
- Lo que resuelven otras tareas que tocan los mismos requisitos:
  - la pista `/` del buscador y la ayuda del filtro de etiquetas: reinalx/spa-lessoner#65;
  - los puntos de color del selector Error/Mejora y la tecla «Enter» de los formularios: reinalx/spa-lessoner#66;
  - el latido del punto ámbar: reinalx/spa-lessoner#67, que define la clase que aquí se aplica.
- «Empezar una clase ahora» en el desplegable de clase de escritorio: en escritorio, «Empezar clase» se queda en el menú lateral.

## Impact

- `src/shared/ui`: `tagColors.ts`, `Chip.module.css`, `EmptyState` y `tokens.css`.
- `src/features/tags/model/tagColor.ts`, `TagChip.tsx` y `TagPicker.tsx`.
- `src/features/entries`: `AddEntryButton`, `EntryDetailView`, `EntryDetailEditor`, `DeleteEntryMenuItem`, `EntryCard` y `EntryLogCard`, `PendingNavIndicators`, `PendingBanner` y `EntryDetailContent`, además de `useEntryCapture` para empezar la clase al guardar.
- `src/features/class-sessions`: `StartClassPrompt`, `ClassSessionIndicator`, `ClassSessionOptions`, `ClassSessionField`, `ClassSessionList` y `ClassSessionsPage`.
- `src/app`: `PlaceholderPage`, `layout/AppLayout.module.css` y `router.tsx`; `src/features/auth/pages/LoginPage.tsx`.
- Sin cambios de API: se usan `POST /api/class-sessions` y `POST /api/entries`, que ya existen.
