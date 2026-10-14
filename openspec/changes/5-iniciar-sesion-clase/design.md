## Context

- Se apila sobre la PR de reinalx/spa-lessoner#4 (`feat/4-acceso-sesion`), que trae:
  - `AppLayout` con los huecos `primaryAction` y `activeSession` sin usar. `activeSession` se pinta en el área de
    rejilla `session`: bajo la barra superior en móvil y al pie del menú lateral, sobre «Cerrar sesión», desde 900 px.
    Es justo donde el diseño pone la banda y la tarjeta.
  - `Sheet` sobre `<dialog>` nativo: hoja inferior en móvil y diálogo centrado desde 900 px. `showModal()` enfoca el
    primer elemento enfocable, que es su botón «Cerrar».
  - `ToastProvider`/`useToast`, `TextField`/`TextArea` con `optional`, `Button` con `loading` y `Skeleton`.
  - `apiClient` (openapi-fetch) con CSRF y `ApiError`. Un fallo de red llega como `TypeError` (`loginFailure` de `auth`
    lo distingue así) y los `401` de sesión terminada ya los gestiona `queryClient`.
  - Rutas provisionales con `PlaceholderPage` («Muy pronto») y MSW con `onUnhandledRequest: 'error'`.
- No hay diálogo centrado de confirmación en `shared/ui`; el diseño lo usa aquí y en #19.
- Contrato: change `15-iniciar-sesion-clase` de reinalx/mic-lessoner#15, §1 de su design.md:

| Operación | Uso aquí | Respuestas que trata la SPA |
|---|---|---|
| `GET /api/class-sessions/active` (`getActiveClassSession`) | Indicador | `200` `ClassSession` · `204` sin clase |
| `POST /api/class-sessions` (`startClassSession`), cuerpo `StartClassSessionRequest` `{ title, note, finishActive }` | Empezar y «Finalizarla y empezar otra» | `201` `ClassSession` · `409` `ClassSessionAlreadyActiveProblem` (`code` `CLASS_SESSION_ALREADY_ACTIVE`, `details.activeSession`) · resto, error genérico |
| `PATCH /api/class-sessions/{id}` (`updateClassSession`), cuerpo `UpdateClassSessionRequest` `{ title, note }` | Hoja «Título y nota» | `200` `ClassSession` · resto, error genérico |

  `ClassSession` es `{ id, title: string | null, note: string | null, startedAt, endedAt: string | null }`. El `PATCH`
  sustituye título y nota a la vez, así que la SPA envía siempre los dos.

## Goals / Non-Goals

**Goals:**
- Que el indicador viva en el layout y recupere la clase en curso del servidor, sin estado local que se desincronice.
- Dejar exportado de la feature lo que reutilizarán #6, #7 y #8: tipo `ClassSession`, `useActiveClassSession`,
  `displayTitle`, la hoja de edición, la ruta de la clase en curso y los handlers de MSW.

**Non-Goals:**
- La pantalla de la clase en curso, los contadores y la confirmación de finalizar (ver proposal.md).
- Guardar en el dispositivo lo escrito en la hoja entre recargas: se conserva mientras la hoja esté abierta, que es lo
  que pide el diseño.

## Decisions

### 1. Estructura de la feature

```
src/features/class-sessions/
├── api/classSessionsApi.ts        # getActiveClassSession, startClassSession, updateClassSession
├── model/
│   ├── classSession.ts            # ClassSession, claves de query, displayTitle, defaultTitle
│   ├── time.ts                    # formatElapsed (HH:MM), describeStart («hoy a las 18:00»), formatDuration («3 h 20 min»)
│   ├── sessionFailure.ts          # alreadyActive | offline | unexpected, a partir del error
│   └── stillInClass.ts            # umbral de 3 h y lectura/escritura de «Sigo en clase»
├── hooks/                         # useActiveClassSession, useStartClassSession, useUpdateClassSession, useNow
├── components/                    # ClassSessionIndicator, StartClassPrompt, ActiveClassBanner, ForgottenClassBanner,
│                                  # StartClassSheet, AlreadyActiveDialog, EditClassSessionSheet, ClassSessionFields
├── paths.ts                       # ACTIVE_CLASS_SESSION_PATH = '/clases/en-curso'
├── testing/classSessionHandlers.ts
└── index.ts
```

`index.ts` exporta `ClassSessionIndicator`, `EditClassSessionSheet`, `useActiveClassSession`, `displayTitle`,
`ACTIVE_CLASS_SESSION_PATH`, `classSessionHandlers` y el tipo `ClassSession`.

### 2. Datos con TanStack Query

- Claves: `['class-sessions']` para todo lo de la feature y `['class-sessions', 'active']` para la clase en curso, de
  modo que #6 y #8 cuelguen las suyas de la primera.
- `useActiveClassSession`: `GET /active` y `ClassSession | null` (`204` → `null`). `staleTime` de 30 s y los
  `refetchOnWindowFocus`/`refetchOnReconnect` por defecto: al volver a la app se ve la clase empezada o finalizada en
  otro dispositivo.
- `useStartClassSession`: `networkMode: 'always'`, como `useLogIn`, para que sin conexión falle al momento con
  `TypeError` en vez de quedarse en pausa. Al acabar bien, `setQueryData` de la clase en curso con la respuesta. No hay
  `onMutate` optimista: el diseño muestra «Empezando…» y el servidor decide si se puede empezar.
- `useUpdateClassSession`: al acabar bien, si es la clase en curso, `setQueryData` de `['class-sessions', 'active']`, e
  invalida `['class-sessions']` para el listado y el detalle de #8.
- `sessionFailure(error)`: `alreadyActive` con la `ClassSession` de `details.activeSession` si es un `ApiError` `409`
  con `code` `CLASS_SESSION_ALREADY_ACTIVE`; `offline` si es un `TypeError`; `unexpected` en el resto. Lo usan la hoja
  de empezar y la de editar.

### 3. Indicador en el layout

- `router.tsx` pasa `<ClassSessionIndicator />` al hueco `activeSession` de `AppLayout`. `src/app` solo importa del
  `index.ts` de la feature.
- `ClassSessionIndicator` decide qué pintar y es dueño de la hoja y del diálogo:
  - consultando: `Skeleton` de la altura de la banda, para que no salte;
  - sin clase, o si la consulta falla: `StartClassPrompt`. Si falla, el servidor sigue siendo quien decide: si ya había
    una, el `409` abre el diálogo;
  - con clase: `ActiveClassBanner` o, si toca, `ForgottenClassBanner` (§5).
- Un solo componente por estado para móvil y escritorio. Las diferencias (banda o tarjeta, subtítulo de «Empezar
  clase») van en CSS con la misma consulta `min-width: 900px` que el layout. El texto que no aplica se oculta con
  `display: none`, que también lo saca del árbol de accesibilidad.
- `ActiveClassBanner` es un enlace (`<Link>`) a `ACTIVE_CLASS_SESSION_PATH`, con «Clase en curso · HH:MM» y «Ver
  clase». `useNow(30_000)` refresca el tiempo, y si el reloj del dispositivo va por detrás del servidor, el tiempo
  transcurrido no baja de `00:00`. La línea de contadores del diseño se deja para #6.
- La ruta `clases/en-curso` se registra con `PlaceholderPage` y el título de sección «Clase en curso», para que «Ver
  clase» ya navegue. #6 cambia solo el `element`.

### 4. Hoja «Empezar clase» y diálogo «Ya tienes una clase en curso»

- `StartClassSheet` reutiliza `Sheet`. El foco inicial cae en «Cerrar», el primer enfocable, y no en «Título»: así no
  se abre el teclado. Los campos (`ClassSessionFields`, compartidos con la hoja de edición) llevan
  `maxLength` 120 y 1000, `autoComplete="off"`, `enterKeyHint="next"` en el título y, como ejemplo del título,
  `defaultTitle(new Date())`. El botón principal es de ancho completo en móvil; en escritorio va con «Cancelar».
- Envío: `title` y `note` recortados, `null` si quedan vacíos, y `finishActive` según de dónde venga.
- La hoja guarda el último intento (`finishActive` incluido), para que «Reintentar» repita exactamente esa petición.
- `409`: `AlreadyActiveDialog`, un `Dialog` nuevo de `shared/ui` (`<dialog>` modal centrado con `role="alertdialog"`
  y foco inicial en la acción principal) sobre la hoja abierta: el `top layer` de los `<dialog>` modales los apila
  sin más. «Volver a la clase» y Escape: `setQueryData` de la clase en curso con `details.activeSession`, y cierra el
  diálogo y la hoja. «Finalizarla y empezar otra»: la misma mutación con `finishActive: true` y lo escrito, con
  «Empezando…» en ese botón. Si falla, se cierra el diálogo y la hoja enseña el aviso.
- Aviso de error dentro de la hoja: un `Alert` nuevo en `shared/ui` (`role="alert"`, tono de error e icono `offline`
  o `alert`). `LoginNotice` es interno de `auth` y no se puede importar desde otra feature.
- Éxito: cierra la hoja y muestra el toast `success` «Clase empezada. Lo que apuntes irá a ella.». No se navega.

### 5. «¿Sigues en clase?»

- Umbral fijo de 3 h en `stillInClass.ts`. Toca preguntar si `now − max(startedAt, confirmadoEn) ≥ 3 h`.
- «Sigo en clase» guarda la hora en `localStorage` con la clave `lessoner.class-sessions.still-in-class.<id>`, para
  que la respuesta sobreviva a recargas y no afecte a otras clases. Toda lectura y escritura va en `try/catch`: sin
  almacenamiento (modo privado), el aviso funciona igual durante la visita y vuelve a preguntar al recargar.
- Textos: `describeStart` da «hoy», «ayer» o «el lun 12 oct», seguido de «a las HH:MM», y `formatDuration`, «3 h 20
  min» (sin minutos cuando valen 0, y en horas aunque pase de un día).
- El botón «Finalizar» del diseño abre la confirmación de #19. Lo añade #7 en este mismo componente; aquí no se pinta,
  porque aún no se puede finalizar.

### 6. Nombre por defecto y formato de fechas

- `defaultTitle(date)` monta «Clase del mar 13 oct» con `Intl.DateTimeFormat('es-ES', { weekday: 'short', day:
  'numeric', month: 'short' })` y `formatToParts`, sin las comas ni los puntos que añaden algunos motores. Septiembre
  sale «sept», que es la abreviatura de `es-ES`. Usa la zona horaria del dispositivo.
- `displayTitle(session)` = `session.title ?? defaultTitle(new Date(session.startedAt))`. Lo usan el diálogo, la hoja de
  edición y, después, #6 y #8.

### 7. Hoja «Título y nota»

`EditClassSessionSheet({ session, open, onClose })`: misma `Sheet` y mismos campos, rellenos con lo que tiene la clase,
el texto con `defaultTitle` de su inicio, «Guardar»/«Guardando…», toast `success` «Título y nota guardados» y los mismos
avisos de error con «Reintentar». Aquí no la abre ninguna pantalla: #6 la conecta desde «Editar título y nota» y #8
desde el detalle.

### 8. MSW y tests

- `classSessionHandlers` con respuestas tipadas con `components`/`operations` de `schema.d.ts`, como `authHandlers`:
  `none()`, `active(session)`, `activeUnavailable()`, `startAccepted(onRequest?)`, `startConflict(active)`,
  `startOffline()`, `startUnavailable()`, `updateAccepted(onRequest?)` y `updateOffline()`, más una factoría de
  `ClassSession` de prueba.
- Tiempo controlado con `vi.useFakeTimers({ toFake: ['Date'] })` o con `useNow` alimentado desde el test, para no
  depender del reloj real.

## Risks / Trade-offs

- [El contrato no existe aún en `main` de `mic-lessoner`] → `npm run api:sync` contra la rama de
  reinalx/mic-lessoner#15 en cuanto suba su spec (su primera tarea). Hasta entonces, MSW con el contrato de este change.
- [La hoja de edición no es accesible desde ninguna pantalla hasta #6] → Se prueba con tests de componente. El criterio
  «puedo añadirlos o cambiarlos después» de #13 solo se puede comprobar a mano cuando llegue #6 (o #8).
- [El indicador sin contadores hasta #6] → El diseño los pinta, pero sin entradas asociadas (#18) siempre valdrían 0.
- [El reloj del dispositivo y el del servidor difieren] → El tiempo transcurrido se calcula en el dispositivo desde
  `startedAt` y no baja de `00:00`. Una diferencia de minutos solo adelanta o retrasa un poco el aviso de 3 h.
- [«Sigo en clase» se recuerda por dispositivo] → En otro dispositivo vuelve a preguntar a las 3 h. Es suficiente para
  un recordatorio.
- [Peticiones sin handler hacen fallar los tests] → Los tests que montan el layout registran
  `classSessionHandlers.none()`.
