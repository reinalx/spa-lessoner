## Context

- Hay `<kbd>` en `AddEntryButton`, `EntryDetailView`, `EntryDetailEditor` y `DeleteEntryMenuItem`. Los de `EntryForm`, `InlineEntryForm` y `SearchField` los quitan reinalx/spa-lessoner#66 y #65.
- `tagColor()` traduce el `color` de la API a un par de `TAG_COLORS`, que se usa en `TagChip` y `TagPicker`. Además, `Chip.module.css` tiene un `aria-pressed` índigo (`#e0e7ff` y `#3730a3`).
- `PendingNavIndicators` aporta el distintivo, la etiqueta y el chip de pendientes al layout, y `PendingBanner` la banda amarilla.
- `StartClassPrompt` pinta la banda y la tarjeta «Empezar clase» dentro de `ClassSessionIndicator`, que el layout monta en todas las pantallas.
- El borrador de entrada guarda `classSessionId: string | null`. `useEntryCapture.save` envía `POST /api/entries` con clave de idempotencia, y la clase se elige con el slot `ClassFieldSlot`, que aporta class-sessions.

## Goals / Non-Goals

**Goals:**
- Un solo sistema visual: un estilo de enlace, color solo con significado, menos pastillas y nada de jerga.

**Non-Goals:**
- Cambios en la API o en el backend.
- Mover «Empezar clase» del menú lateral en escritorio.

## Decisions

- **Atajos en el tooltip.** Se quitan los `<kbd>` y el atajo pasa al `title` del botón («Nueva entrada (N)»…). Se mantiene `aria-keyshortcuts`, que es lo que lo anuncia a los lectores de pantalla.
- **Etiquetas neutras.** `TagChip` y los chips del selector dejan de llamar a `tagColor()`.
  - Neutro: `--color-paper` de fondo, `--color-line` de borde y `--color-ink-muted` de texto.
  - Elegido: `--color-marker-soft` de fondo, borde de `--color-ink` y marca.
  - `TAG_COLORS` y `tagColor` se eliminan, y el `color` de la API se ignora. Se elimina el índigo de `Chip.module.css`.
- **Pendientes.**
  - `PendingNavIndicators.chip` pasa a ser un `Link` con el número en `--color-pending`, `aria-label` y `title` «N pendientes», y nada con 0.
  - `PendingBanner` pasa a una fila blanca con un punto ámbar, que usa la clase de latido de reinalx/spa-lessoner#67 si ya existe; si no, el punto es estático.
  - Las tarjetas cambian la pastilla por un punto `role="img"` con `aria-label="Pendiente"`.
- **«Empezar clase».** `StartClassPrompt` deja de montarse en el layout del móvil.
  - En escritorio pasa a un botón secundario dentro del bloque de acciones del menú lateral, junto a «Nueva entrada».
  - En el móvil, `ClassSessionsPage` pinta arriba el botón, que abre la misma `StartClassSheet`.
- **«Empezar una clase ahora».** Un valor centinela `NEW_CLASS` en `classSessionId` del borrador, que solo ofrece el selector del móvil.
  - `useEntryCapture` acepta un `prepareClass(draft)` opcional, que inyecta la app desde class-sessions. Con `NEW_CLASS`, este llama a `useStartClassSession` (`POST /api/class-sessions` sin título ni nota) y adopta la clase en curso.
  - Hecho eso, el borrador pasa a la clase en curso: campo fijo, `classSessionId` vacío y la clase la asigna el servidor. Después se envía la entrada como siempre.
  - Si falla el inicio, se muestra el aviso y no se envía la entrada. Si falla la entrada, el reintento ya no tiene `NEW_CLASS`, así que no empieza otra clase.
  - Así `entries` no importa nada interno de class-sessions, igual que hoy con `ClassFieldSlot`.
  - Alternativa descartada: empezar la clase al elegir la opción. Dejaría una clase en curso si se cancela la entrada.
- **Detalle.** `EntryDetailContent` usa títulos en caja normal y `--color-ink-soft`, y para los vacíos un botón «+ Añadir explicación» o «+ Añadir etiquetas» que entra en edición con el foco en ese campo.
- **Clases en el móvil.** `ClassSessionList` cambia los distintivos por una línea de texto con « · ».
- **«Muy pronto».** `PlaceholderPage` pasa a texto alineado a la izquierda, con un título por sección y sin `EmptyState` ni icono.
- **Limpieza de color.** Se busca `#[0-9a-f]{3,6}` fuera de `tokens.css` y se pasa a tokens. Los enlaces de acción («Cambiar», «Ir a la clase», «Ver clases anteriores», «Más etiquetas») van en tinta, con subrayado donde son enlaces.
- **Acceso.** Se elimina de `LoginPage` el aviso de la sesión de 30 días.

## Risks / Trade-offs

- [Quitar `tagColor` puede dejar tests que comprueban colores de etiqueta.] → Se sustituyen por los de los nuevos escenarios de `tags`.
- [Empezar una clase y guardar son dos peticiones: si falla la segunda, la clase queda en curso.] → Es el comportamiento acordado: la clase ya existe y el reintento la usa; el aviso de error es el de siempre.
- [El número de pendientes del menú lateral es un objetivo pequeño.] → La fila tiene 44 px y el enlace ocupa toda la altura de la fila, con un ancho mínimo de 32 px.
