## 1. Piezas compartidas

- [x] 1.1 Añadir el icono `settings` (engranaje de `H144-Menu-movil`) a `src/shared/ui/Icon.tsx` y `MenuSeparator`
  (`role="separator"`) a `src/shared/ui/Menu.tsx`, exportado desde `shared/ui/index.ts`. Test en `Menu.test.tsx`: con
  un separador entre dos `MenuItem`, la flecha abajo lleva el foco del primero al segundo sin pararse en él.
- [ ] 1.2 Con `prefers-reduced-motion: reduce`, `transform: none` en el `:active` de `Button` y del disparador de
  `Menu`. Verificar en el navegador, con movimiento reducido emulado, que «Nueva entrada» no se encoge al mantenerlo
  pulsado, y sin él, que sí.

## 2. Feature `settings`

- [ ] 2.1 Crear `src/features/settings` con `model/settingsSections.ts` (`SETTINGS_SECTIONS`: «Registros» › «Etiquetas»,
  «Crea, renombra y elimina tus etiquetas», icono `tag`, destino `/ajustes/etiquetas`), las rutas `SETTINGS_PATH` y
  `TAGS_SETTINGS_PATH` y su `index.ts`; añadir la fila `settings` a `src/features/README.md`.
- [ ] 2.2 `SettingsPage` según `H144-Ajustes-movil` y `H144-Ajustes-escritorio`: cabecera con «Volver» solo en el
  móvil y título de 24 px (32 px en escritorio); por sección, encabezado en versalitas de 12 px y lista de filas de
  64 px con icono sobre `--color-marker-soft`, nombre, descripción y flecha; ancho máximo de 640 px en escritorio; la
  fila abre su destino con `state: { fromSettings: true }`. Tests: se ven «Registros» y «Etiquetas» con su
  descripción y no se envía ninguna petición (MSW sin handlers); con una lista de dos secciones pasada al componente,
  se pintan en orden con el mismo marcado.
- [ ] 2.3 Vuelta atrás (design, decisión 3): «Volver» de Ajustes con `navigate(-1)` si la entrada tiene `fromApp` y
  `navigate('/', { replace: true })` si no; `BackToSettings` (icono «Volver a Ajustes» en el móvil, «‹ Ajustes» en
  escritorio, `<Link to="/ajustes">`) con `navigate(-1)` si tiene `fromSettings` y `replace` a `/ajustes` si no.
  Tests: abierto directamente, «Volver» lleva a `/` y `router.state.historyAction` es `REPLACE`; desde
  `/?tipo=error` → Ajustes → Etiquetas, «Volver a Ajustes» y «Volver» devuelven a `/?tipo=error`.
- [ ] 2.4 `SettingsMenuItem` (icono `settings`, «Ajustes», cierra el menú y navega a `/ajustes` con `fromApp`) y
  `SettingsNavLink` (pie del menú lateral, `aria-current="page"` en `/ajustes/*`, fondo `--color-marker-soft`,
  navega con `fromApp`). Tests de ambos con `renderRoutes`.

## 3. Layout y rutas

- [ ] 3.1 `navigation.ts` sin «Etiquetas»; barra inferior con `grid-auto-flow: column; grid-auto-columns: minmax(0,
  1fr)`. Actualizar `AppLayout.test.tsx`: la navegación tiene «Registros», «Clases» y «Métricas», y en
  `/ajustes/etiquetas` ninguna está marcada.
- [ ] 3.2 `AccountMenuItems` en `src/app/layout` (`SettingsMenuItem`, `MenuSeparator`, `LogoutMenuItem`), usado por el
  menú «Más opciones» de `AppLayout` y por el `accountMenu` de `ClassSessionPage` y `ActiveClassSessionPage` en el
  router. Pie del menú lateral (`.logout` → `.account`) con `SettingsNavLink` encima de `LogoutButton` y la línea
  superior de `H144-Ajustes-escritorio`. Tests: a 390 px el menú muestra «Ajustes», el separador y «Cerrar sesión» en
  ese orden, con el foco en «Ajustes» al abrirse; pulsar «Ajustes» cierra el menú y abre `/ajustes`; el menú de una
  clase incluye «Ajustes»; a 1280 px el pie tiene «Ajustes» marcado en `/ajustes/etiquetas`.
- [ ] 3.3 Rutas `ajustes` y `ajustes/etiquetas` con `ownHeader: true` y `mobileChrome: 'hidden'`; `etiquetas` como
  `<Navigate to="/ajustes/etiquetas" replace />` dentro de `RequireAuth`; quitar `headerAction: <NewTagButton />`,
  `floatingEntryAction` y `useFloatingEntryActionHidden`. Tests en `router.test.tsx`: `/etiquetas` acaba en
  `/ajustes/etiquetas` con la pantalla «Etiquetas»; sin sesión, en `/acceso`; a 390 px, `/ajustes` y
  `/ajustes/etiquetas` no tienen navegación inferior ni «Añadir», y a 1280 px sí «Nueva entrada».

## 4. Pantalla «Etiquetas» compacta

- [ ] 4.1 `TagsPage` con prop `back` y cabecera propia según `H144-Etiquetas-movil` y `H144-Etiquetas-escritorio`:
  título, total («N etiquetas», sin «· las más usadas primero») y «Nueva»/«Nueva etiqueta» solo con lista; nota al
  pie de móvil o escritorio; ancho máximo de 640 px en escritorio. Absorber `NewTagButton` y dejar de exportarlo.
  Actualizar `TagsPage.test.tsx` (ruta `/ajustes/etiquetas`, «4 etiquetas» también en escritorio, sin «Nueva» en
  vacío, carga y error).
- [ ] 4.2 `TagsList` compacta: filas de 44 px (40 px en escritorio), número en cifras tabulares sin icono,
  `aria-label` «<nombre>, N entradas» («1 entrada», «0 entradas»), fondo `--color-paper` al pulsar y hover solo con
  puntero fino; esqueleto de 6 filas del mismo alto. Actualizar las aserciones de `TagsPage.test.tsx` que leían
  «Sin entradas»/«N entradas» en la fila (`getByRole('button', { name: 'Ortografía, 0 entradas' })`).
- [ ] 4.3 Vacío y error según `H144-EtiquetasVacia-movil` y `H144-EtiquetasError-movil` (tarjeta naranja con
  «Reintentar»), ajustando estilos en la página si `EmptyState`/`LoadFailure` no coinciden. Comprobar en el navegador
  a 390 px las tres variantes contra sus mesas.

## 5. Tests que navegaban a Etiquetas

- [ ] 5.1 `manageTags.test.tsx`: sustituir `goTo(user, 'Etiquetas')` por abrir Ajustes (menú «Más opciones» › «Ajustes»
  en el móvil) y pulsar «Etiquetas»; `router.test.tsx`: el cierre de sesión en el móvil parte de `/metricas`.
  Verificar con `npm test` que no queda ninguna referencia a `/etiquetas` fuera del test de la redirección
  (`Logout.test.tsx` usa su propia ruta de prueba y puede quedarse).

## 6. Cierre

- [ ] 6.1 Comprobar mesa a mesa en el navegador a 390 px (`H144-Menu-movil`, `H144-Ajustes-movil`,
  `H144-Etiquetas-movil` y sus tres estados) y a 1280 px (`H144-Ajustes-escritorio`, `H144-Etiquetas-escritorio`):
  tamaños, textos, pulsación a 0,97, menú que crece desde «⋯», y nada de escalas con movimiento reducido. Las hojas y
  diálogos de crear, renombrar y eliminar siguen igual que en la #48.
- [ ] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de hecho
  de la issue marcado (feature propia, mobile-first en 390 px y escritorio, estados de carga, vacío y error, tests con
  Testing Library, red con MSW).
