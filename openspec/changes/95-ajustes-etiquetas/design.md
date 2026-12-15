## Context

- `src/app/layout/navigation.ts` define `NAVIGATION` (cuatro secciones, con «Etiquetas») y `AppLayout` pinta la barra
  inferior (`grid-template-columns: repeat(4, …)`), el menú «Más opciones» con `LogoutMenuItem` y, en escritorio,
  `LogoutButton` al pie del menú lateral.
- Las pantallas de clase (`ClassSessionPage`, `ActiveClassSessionPage`) reciben su parte del menú de la cuenta por la
  prop `accountMenu`, que hoy el router rellena solo con `LogoutMenuItem` y que solo se pinta en el móvil.
- `/etiquetas` usa la cabecera del layout (`handle.title` + `headerAction: <NewTagButton />`) y
  `floatingEntryAction: 'hidden'`, que solo usa esa ruta. `TagsPage` pinta el resumen («· las más usadas primero» en
  escritorio) y `TagsList`, con filas de 56 px, «Sin entradas»/«N entradas» y flecha o lápiz.
- Pendientes ya resuelve una subpantalla a pantalla completa en el móvil: `ownHeader: true` + `mobileChrome: 'hidden'`
  y una cabecera propia distinta en móvil y escritorio (`useMediaQuery(DESKTOP_QUERY)`). `BackButton` de
  `class-sessions` ya usa `location.key === 'default'` para decidir entre `navigate(-1)` y una ruta fija.
- El movimiento de la #127 ya está en el sistema: `Button` y el disparador de `Menu` con `:active` a escala 0,97 y
  `--motion-press` (120 ms, `--ease-out`); `Popover` crece desde su esquina (`transform-origin: top right` con
  `align="end"`) de 0,96 a 1 en `--motion-fast` (150 ms). Con movimiento reducido, `base.css` deja las transiciones en
  0,01 ms, pero la escala de `:active` se sigue aplicando de golpe.

## Goals / Non-Goals

**Goals:**
- Ajustes como pantalla genérica alimentada por una lista de secciones, sin conocer las features que enlaza.
- Reutilizar el patrón de subpantalla de Pendientes y las hojas y diálogos de etiquetas sin tocarlos.
- Una vuelta atrás que no ensucie el historial.

**Non-Goals:**
- Cambiar `Popover` ni los tokens de movimiento globales.
- Tocar `TagSheet`, `DeleteTagConfirm`, sus hooks o el contrato de la API.

## Decisions

1. **Feature nueva `settings`.** `src/features/settings` con `pages/SettingsPage.tsx`, `model/settingsSections.ts`
   (la lista `SETTINGS_SECTIONS: { title, items: { to, label, description, icon }[] }[]`, hoy solo «Registros» ›
   «Etiquetas» → `/ajustes/etiquetas`, icono `tag`), `components/SettingsMenuItem.tsx` (menú del móvil),
   `components/SettingsNavLink.tsx` (pie del menú lateral) y `components/BackToSettings.tsx`. Exporta desde su
   `index.ts` las rutas (`SETTINGS_PATH = '/ajustes'`, `TAGS_SETTINGS_PATH = '/ajustes/etiquetas'`) y esos
   componentes. *Alternativa:* poner Ajustes en `src/app` como `NAVIGATION`; se descarta porque es una pantalla con
   comportamiento propio (vuelta atrás, cabeceras) y la screaming architecture pide una feature. Ajustes no importa
   `tags`: solo guarda rutas y textos; la pantalla de etiquetas recibe la vuelta por props.

2. **Rutas.** Dentro del layout privado: `ajustes` (`handle: { title: 'Ajustes', ownHeader: true, mobileChrome:
   'hidden' }`, `<SettingsPage />`) y `ajustes/etiquetas` (igual, `title: 'Etiquetas'`, `<TagsPage back={<BackToSettings />} />`).
   `etiquetas` pasa a `<Navigate to={TAGS_SETTINGS_PATH} replace />`, dentro de `RequireAuth`, para que sin sesión
   lleve a `/acceso` como cualquier ruta privada. Se borran `floatingEntryAction` y `useFloatingEntryActionHidden` de
   `routeHandle.ts` y `AppLayout`, que solo usaba `/etiquetas` (`mobileChrome: 'hidden'` ya oculta el botón flotante).

3. **Volver sin ensuciar el historial.** Los accesos a Ajustes (`SettingsMenuItem`, `SettingsNavLink`) navegan con
   `state: { fromApp: true }` y la fila de un apartado con `state: { fromSettings: true }`. El «‹» de Ajustes hace
   `navigate(-1)` si su entrada tiene `fromApp` y, si no (marcador, recarga, redirección), `navigate('/', { replace:
   true })`. `BackToSettings` hace `navigate(-1)` con `fromSettings` y, si no, `navigate(SETTINGS_PATH, { replace:
   true })`. Así Registros → Ajustes → Etiquetas → ‹ → ‹ vuelve a Registros con sus parámetros, y el botón atrás del
   navegador no reaparece en Ajustes. *Alternativa:* guardar la ruta de origen en el estado y navegar hacia delante; se
   descarta porque apila entradas y el botón atrás del navegador volvería a Ajustes. `BackToSettings` es un `<Link
   to="/ajustes">` (se puede abrir en otra pestaña) que intercepta el clic: en el móvil, solo el icono con
   `aria-label="Volver a Ajustes"`; en escritorio, «‹ Ajustes» en texto.

4. **Menú de la cuenta compartido.** Un componente `AccountMenuItems({ close })` en `src/app/layout` pinta
   `SettingsMenuItem`, `MenuSeparator` y `LogoutMenuItem`. Lo usan el menú de `AppLayout` y el `accountMenu` de las dos
   pantallas de clase en el router, así los tres menús no se desincronizan. `SettingsMenuItem` es un `MenuItem` (botón
   con `role="menuitem"`, como el resto) que cierra el menú y navega; sin descripción, como en `H144-Menu-movil`.
   `MenuSeparator` se añade a `shared/ui/Menu.tsx` (`role="separator"`, 1 px, `--color-line`, margen 4 px 6 px); la
   navegación con flechas ya solo recorre `[role="menuitem"]`.

5. **Pie del menú lateral.** El contenedor `.logout` de `AppLayout` pasa a `.account` y lleva `SettingsNavLink` encima
   de `LogoutButton`, con la línea superior de `H144-Ajustes-escritorio`. `SettingsNavLink` marca `aria-current="page"`
   con `matchPath('/ajustes/*')` y el fondo amarillo suave del diseño (`--color-marker-soft`, el mismo que el icono de
   la fila de Ajustes). En el móvil sigue oculto, como hoy el pie.

6. **Barra inferior.** `grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr)` en vez de `repeat(4, …)`: reparte
   las secciones que haya, así añadir «Tests» en la #146 no toca el CSS.

7. **Cabecera propia de Etiquetas.** `TagsPage` recibe `back?: ReactNode` y pinta su cabecera (como Pendientes): en el
   móvil, una línea con `back`, el título de 24 px con el total debajo y «Nueva»; en escritorio, `back` encima y una
   fila con el título de 32 px, el total y «Nueva etiqueta». «Nueva» solo con lista (`tags.data.length > 0`), como
   hoy `NewTagButton`, que se absorbe en la página y deja de exportarse. El resumen pierde «· las más usadas primero».
   El estado de vacío y de error se pintan con `EmptyState` y `LoadFailure`; si no coinciden con
   `H144-EtiquetasVacia-movil` / `H144-EtiquetasError-movil` (el error es una tarjeta naranja con «Reintentar»
   secundario), se ajusta con estilos de la página, sin cambiar los componentes compartidos.

8. **Lista compacta.** `TagsList` con filas de 44 px (40 px desde 900 px), nombre de 15 px con elipsis, número en
   `font-variant-numeric: tabular-nums`, sin icono, separadas por una línea de 1 px. `aria-label` de la fila:
   `${name}, ${count === 1 ? '1 entrada' : `${count} entradas`}` (el diseño anuncia «0 entradas», no «Sin
   entradas»; `formatEntryCount` sigue para las hojas). Esqueleto de 6 filas del mismo alto con dos barras (nombre y
   número de 20 px). Nota al pie con el texto de móvil o escritorio según `DESKTOP_QUERY`. Ancho máximo de 640 px en
   escritorio para cabecera, lista y nota (también en Ajustes).

9. **Movimiento.** Se usa lo que ya tiene el sistema: `Button` y los nuevos enlaces y filas con `:active` a escala 0,97
   y `--motion-press`; las filas (de Ajustes y de Etiquetas) solo cambian de fondo a `--color-paper` al pulsarlas, y
   el hover solo con `(hover: hover) and (pointer: fine)`; el menú «⋯» es el `Popover` actual, que ya crece desde su
   botón. El diseño indica 160 ms y una escala inicial de 0,97 para el menú; se mantienen los 120 ms y 0,96 del
   requisito «Desplegables desde su origen» y de los tokens para que todos los menús y botones de la app se muevan
   igual (la diferencia no se aprecia). Con movimiento reducido se añade `transform: none` al `:active` de `Button`,
   del disparador de `Menu` y de las piezas nuevas, porque el requisito «Movimiento reducido» prohíbe escalas y la
   regla global solo acorta la transición.

10. **Icono `settings`.** Se añade a `Icon.tsx` el engranaje de trazo de `H144-Menu-movil` (círculo central y
    contorno de 8 dientes), con el mismo grosor que los demás.

## Risks / Trade-offs

- [En el móvil, Ajustes y Etiquetas no tienen «Cerrar sesión»] → Es lo que pide el diseño (subpantallas con «‹»,
  como Pendientes); se cierra la sesión al volver. El requisito de `auth` lo recoge.
- [`location.state` se pierde al abrir Ajustes en otra pestaña o al recargar] → Se cae a la ruta fija con `replace`,
  que es el comportamiento pedido para una entrada directa.
- [Tests que dependían de «Etiquetas» en la navegación o de `/etiquetas` con el menú del móvil] → Se reescriben en las
  tareas: el de cerrar sesión en móvil pasa a `/metricas`, porque en `/ajustes/etiquetas` el móvil ya no tiene menú.
- [El nombre accesible «0 entradas» difiere del «Sin entradas» de las hojas] → Es el texto del diseño; las hojas no
  cambian.
