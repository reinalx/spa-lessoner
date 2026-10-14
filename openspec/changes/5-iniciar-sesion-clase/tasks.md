## 1. Contrato y mocks

- [x] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#15, cuya spec es su
  primer commit, y commitear `src/shared/api/openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que
  existen `paths['/class-sessions']`, `paths['/class-sessions/active']`, `paths['/class-sessions/{id}']` y
  `components['schemas']['ClassSession']`, y que el contrato coincide con la tabla de design.md (Context).
- [x] 1.2 `testing/classSessionHandlers.ts` con los handlers de design.md §8 y una factoría de `ClassSession`, y
  `classSessionHandlers.none()` en los tests que montan el layout (`AppLayout.test.tsx`, `router.test.tsx`). Verificar
  que `npm test` sigue en verde.

## 2. Modelo y datos

- [x] 2.1 `model/classSession.ts` (tipo, claves de query, `defaultTitle`, `displayTitle`) y `model/time.ts`
  (`formatElapsed`, `describeStart`, `formatDuration`). Verificar con tests unitarios: «Clase del mar 13 oct», sin
  comas ni puntos, y septiembre como «sept»; `00:00`, `01:12`, `27:05` y nunca negativo; «hoy», «ayer» y «el lun 12
  oct a las 18:00»; «3 h 20 min» y «3 h».
- [x] 2.2 `model/sessionFailure.ts` y `model/stillInClass.ts`. Verificar con tests: `409` con
  `CLASS_SESSION_ALREADY_ACTIVE` → `alreadyActive` con la clase de `details.activeSession`, `TypeError` → `offline`,
  resto → `unexpected`; umbral de 3 h desde el inicio y desde la última confirmación; sin `localStorage` no lanza.
- [x] 2.3 `api/classSessionsApi.ts` y los hooks `useActiveClassSession`, `useStartClassSession`, `useUpdateClassSession`
  y `useNow` (design.md §2). Verificar con tests de hooks contra MSW: `204` → `null`; empezar actualiza la clase en
  curso en la caché; editar la clase en curso la actualiza e invalida `['class-sessions']`.

## 3. Interfaz

- [x] 3.1 `Dialog` y `Alert` en `shared/ui`, exportados desde su `index.ts`. Verificar con tests: `Dialog` es un
  `alertdialog` modal con su título y descripción accesibles, enfoca la acción principal y llama a `onCancel` con
  Escape; `Alert` tiene `role="alert"`.
- [x] 3.2 `ClassSessionIndicator` con `StartClassPrompt`, `ActiveClassBanner` y `ForgottenClassBanner`, conectado al
  hueco `activeSession` de `AppLayout` en `router.tsx`, y la ruta `clases/en-curso` con `PlaceholderPage`. Verificar
  con tests de Testing Library: carga con marcador y sin acciones; sin clase y con la consulta fallida ofrece «Empezar
  clase»; con clase, «Clase en curso · 01:12» y «Ver clase» navega a `/clases/en-curso`; el tiempo avanza; a las 3 h,
  «¿Sigues en clase?» con «Empezó hoy a las 15:10, hace 3 h 20 min.»; «Sigo en clase» vuelve a la banda y se recuerda
  al volver a montar.
- [x] 3.3 `StartClassSheet` con `ClassSessionFields` (design.md §4). Verificar con tests: abre sin foco en los campos,
  con el ejemplo del título y los límites; con los campos vacíos envía `title` y `note` `null`; texto recortado; «Empezando…»
  deshabilitado; éxito sin navegar, con la banda en «Clase en curso · 00:00» y el toast; sin conexión conserva lo
  escrito, avisa y «Reintentar» repite; error del servidor con su aviso; cerrar no envía nada.
- [x] 3.4 `AlreadyActiveDialog`. Verificar con tests: el `409` muestra el texto con el título y «hoy a las 18:00», y el
  nombre por defecto si no tiene título; «Volver a la clase» y Escape cierran todo sin más peticiones y muestran la
  clase en curso; «Finalizarla y empezar otra» envía lo escrito con `finishActive: true` y acaba como un inicio
  correcto; sin conexión vuelve a la hoja con el aviso y «Reintentar» repite con `finishActive: true`.
- [x] 3.5 `EditClassSessionSheet` exportada desde `index.ts` (design.md §7). Verificar con tests: texto con el nombre
  por defecto de la fecha de inicio, campos rellenos, envía título y nota a la vez (vacíos como `null`), «Guardando…»,
  toast «Título y nota guardados» y la clase en curso actualizada en el indicador; sin conexión conserva lo escrito y
  ofrece «Reintentar».

## 4. Cierre

- [ ] 4.1 Comprobar en `npm run dev` con MSW o con el backend de reinalx/mic-lessoner#15, a 390 px y en escritorio
  (1280 px), los estados de las mesas `H13-*`: sin clase, hoja o diálogo, empezando, sin conexión, empezada, ya
  activa, olvidada y edición (montándola a mano o con un test). Que nada salte al pasar de «Empezar clase» a «Clase en
  curso».
- [x] 4.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#5 actualizado.
