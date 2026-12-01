## 1. Atajos en el tooltip

- [ ] 1.1 Quitar `<kbd>` de `AddEntryButton`, `EntryDetailView`, `EntryDetailEditor` y `DeleteEntryMenuItem`, con `title` y `aria-keyshortcuts`. Tests: no hay `<kbd>` en esos componentes y el tooltip dice «Nueva entrada (N)», «Editar entrada (E)», «Cancelar (Esc)», «Guardar cambios (Ctrl+Enter)» y «Eliminar entrada (Supr)».

## 2. Etiquetas neutras

- [ ] 2.1 `TagChip` y `TagPicker` neutros, con la elegida en marker-soft, borde de tinta y marca. Eliminar `tagColor`, `TAG_COLORS` y el índigo de `Chip.module.css`. Tests de los escenarios de `tags` («Chip de una etiqueta», «Elegir dos etiquetas»).

## 3. Pendientes

- [ ] 3.1 `PendingNavIndicators`: en escritorio, número ámbar como enlace a «Pendientes» con `aria-label` y `title`, y nada con 0. Tests de «Tres pendientes en escritorio» y «Al día».
- [ ] 3.2 `PendingBanner` como una fila blanca con punto ámbar («N entradas por completar · Completar ›»). Tests de los tres escenarios de la banda (`H127-Registros-movil`).
- [ ] 3.3 Tarjetas del móvil: punto `role="img"` «Pendiente» en vez de la pastilla, cabeceras de día en caja normal y chips neutros. Si ya existe la clase de latido de #67, aplicarla. Tests de «Agrupación por días» y «Entrada pendiente sin explicación ni etiquetas».

## 4. «Empezar clase»

- [ ] 4.1 Quitar `StartClassPrompt` del layout del móvil y pasarlo a botón secundario bajo «Nueva entrada» en el menú lateral de escritorio, sin descripción. Tests: a 390 px no se ve en «Registros», y a 1280 px está bajo «Nueva entrada» (`H127-Registros-escritorio`).
- [ ] 4.2 Botón «Empezar clase» arriba de la lista en `ClassSessionsPage` (móvil), que abre `StartClassSheet`. Test de «Abrir la hoja en el móvil» (`H127-Clases-movil`).
- [ ] 4.3 Opción «Empezar una clase ahora» en el selector del móvil (centinela `NEW_CLASS`; el campo dice «Clase nueva · Empieza al guardar»), y `prepareClass` en `useEntryCapture`, inyectado desde la app. Tests con MSW de «Empezar una clase al guardar», «Cerrar sin guardar», «Falla al empezar la clase» y el reintento sin una segunda clase (`H127-SelectorClase-movil`).

## 5. Detalle, clases y «Muy pronto»

- [ ] 5.1 `EntryDetailContent`: títulos en caja normal y vacíos como acciones que entran en edición con el foco en su campo. Tests de «Pendiente sin explicación ni etiquetas» y «Entrada completa» (`H127-DetalleCompleto-escritorio`).
- [ ] 5.2 `ClassSessionList`: resumen en texto con « · ». Tests de los escenarios de la tarjeta de clase.
- [ ] 5.3 `PlaceholderPage` como texto, con una frase por sección y sin icono. Test del escenario «Métricas» (`H127-MuyPronto-escritorio`).

## 6. Limpieza

- [ ] 6.1 Navegación activa solo con fondo, sin `inset 3px`, y enlaces de acción en tinta. Pasar a tokens los colores escritos fuera de `tokens.css`. Verificar con `grep -rE "#[0-9a-fA-F]{3,6}" src --include='*.css'` que solo queda `tokens.css`.
- [ ] 6.2 Quitar de `LoginPage` el aviso de la sesión de 30 días y de `ClassSessionField` el texto «No se agrupa en ninguna clase». Actualizar sus tests.

## 7. Cierre

- [ ] 7.1 `npm run lint && npm run typecheck && npm test && npm run build` en verde, con comprobación a 390 px y en escritorio.
