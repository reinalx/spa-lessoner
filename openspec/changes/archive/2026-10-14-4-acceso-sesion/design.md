## Context

- `src/app/router.tsx` monta `AppLayout` con cuatro secciones de relleno (`/`, `/clases`, `/metricas` y
  `/etiquetas`), todas accesibles sin sesión. `PlaceholderPage` pinta el `h1` de cada sección. `src/features/auth/`
  está vacía.
- `apiClient` (openapi-fetch) lanza `ApiError` en toda respuesta que no sea 2xx, con `status`, `code`, `fieldErrors` y
  `problem`. Un fallo de red llega como el `TypeError` de `fetch`. `createQueryClient` no reintenta los 4xx.
- `AppLayout` coloca cada pieza una sola vez con `grid-template-areas`: navegación inferior en móvil y lateral desde
  900 px. En móvil no hay barra superior.
- `src/shared/ui` ya tiene `Button` (con `loading`), `TextField` y `Field`, `BrandMark`, `Icon`, `Sheet`, `useToast`
  y `Skeleton`. `base.css` reduce todas las animaciones a 0,01 ms con `prefers-reduced-motion: reduce`.
- MSW solo se usa en tests (`msw/node`, `onUnhandledRequest: 'error'`).

### Diseño (Claude Design, página «#9 Acceso y cierre de sesión»)

[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD). Decisiones en
https://github.com/reinalx/mic-lessoner/issues/10#issuecomment-6149158790.

| Mesa de trabajo | Qué fija |
|---|---|
| `H9-Acceso-movil` | Acceso en móvil: marca y frase de ejemplo arriba, tarjeta con el formulario abajo y nota de los 30 días. Su propiedad `estado` enseña cada variante. |
| `H9-AccesoCamposVacios-movil` | «Escribe tu usuario» / «Escribe tu contraseña» bajo el campo, con borde de error. |
| `H9-AccesoEntrando-movil` | Botón con indicador y «Entrando…». |
| `H9-AccesoIncorrectas-movil` | Aviso «Usuario o contraseña incorrectos.», contraseña vacía y con el foco. |
| `H9-AccesoBloqueado-movil` | Tarjeta oscura «Acceso bloqueado 15 minutos» con cuenta atrás y «Entrar» deshabilitado. |
| `H9-AccesoSinConexion-movil` | Aviso «No hay conexión. Comprueba tu red y vuelve a intentarlo.» con los campos rellenos. |
| `H9-SesionCerrada-movil`, `H9-SesionCaducada-movil` | Avisos «Has cerrado sesión en este dispositivo.» y «Tu sesión ha caducado. Vuelve a entrar para seguir.» |
| `H9-Carga-movil` | Pantalla de arranque: icono, letras de «Lessoner» que suben una a una, marcador que sube desde la base del punto e indicador de carga a partir de 1,3 s. La animación se ve entera. Sin animación con movimiento reducido. |
| `H9-Menu-movil` | Barra superior con el título y el botón «Más opciones» (⋮); menú con «Cerrar sesión» y «Solo en este dispositivo». |
| `H9-Acceso-escritorio` | Acceso a dos columnas: marca, frase y lema a la izquierda; tarjeta de 400 px centrada a la derecha. |
| `H9-Menu-escritorio` | «Cerrar sesión» al pie del menú lateral, bajo el indicador de clase y una línea divisoria. |

### Contrato de API (de reinalx/mic-lessoner#11, change `11-acceso-sesion`)

Propuesta de la `[BE]`: https://github.com/reinalx/mic-lessoner/issues/11#issuecomment-6149477797. La SPA usa
exactamente este contrato. No lo redefine: se sincroniza con `npm run api:sync` desde la rama de la `[BE]`.

| Operación | Petición | Respuestas que trata la SPA |
|---|---|---|
| `GET /api/auth/me` (`checkSession`) | — | `204` · `401` `UNAUTHENTICATED` · `401` `SESSION_EXPIRED` |
| `POST /api/auth/login` (`logIn`) | `LoginRequest { username (1..100), password (1..72) }` | `204` · `400` `VALIDATION_ERROR` · `401` `INVALID_CREDENTIALS` · `403` `ACCESS_DENIED` · `429` `LoginLockedProblem` (`LOGIN_LOCKED`, `details.retryAfterSeconds`) |
| `POST /api/auth/logout` (`logOut`) | — | `204` (siempre, idempotente) · `403` `ACCESS_DENIED` |

- Los errores llegan en Problem Details (`application/problem+json`) con `code`. Ninguna respuesta trae el nombre del
  usuario.
- Cualquier ruta de `/api` responde `401 UNAUTHENTICATED` si no se envía sesión y `401 SESSION_EXPIRED` si la que se
  envía ya no vale (caducada o cerrada por una rotación de la contraseña).
- La sesión viaja en la cookie `SESSION` (`HttpOnly`), que la SPA no lee. La cookie `XSRF-TOKEN` la emite el backend
  en cualquier respuesta de `/api`, también en el primer `GET /api/auth/me` y en un `403` por CSRF. La SPA la devuelve
  en la cabecera `X-XSRF-TOKEN` en `POST`, `PUT`, `PATCH` y `DELETE`.
- El backend mantiene la sesión hasta el cierre, 30 días sin uso o una rotación de la contraseña. La SPA no gestiona
  caducidades.

## Goals / Non-Goals

**Goals:**
- Que ningún contenido privado se pinte antes de saber que hay sesión.
- Un único punto que reacciona a la sesión terminada, para que las features futuras no lo repitan.
- Reproducir las mesas de trabajo de la página #9 con los componentes de `shared/ui`.
- Animaciones sobrias y coherentes en toda la feature, sin ninguna con movimiento reducido.

**Non-Goals:**
- Guardar en el cliente nada sobre la sesión (`localStorage` ni tokens): la cookie es la única fuente de verdad.
- Pantalla 404 para rutas desconocidas.
- Transiciones entre secciones de la app.

## Decisions

### 1. Estructura de la feature `auth`

```
src/features/auth/
├── api/authApi.ts            # checkSession, logIn, logOut
├── model/session.ts          # Session, sessionQueryKey, isSessionEnded(error), endSession(queryClient, reason)
├── model/loginFailure.ts     # loginFailure(error): invalid | locked(retryAfterSeconds) | offline | unexpected
├── model/countdown.ts        # formatCountdown(seconds) → «m:ss», lockMinutes(seconds)
├── hooks/                    # useSession, useLogIn, useLogOut, useCountdown(deadline)
├── components/               # RequireAuth, LoginForm, LoginNotice, MistakeExample, LogoutMenuItem, LogoutButton
├── pages/LoginPage.tsx       # + LoginPage.module.css
├── testing/authHandlers.ts   # handlers de MSW del contrato
└── index.ts                  # RequireAuth, LoginPage, LogoutMenuItem, LogoutButton, sessionQueryKey, isSessionEnded, endSession y authHandlers
```

- `Session` es `{ status: 'authenticated' }` o `{ status: 'anonymous', endedBy?: 'logout' | 'expiry' }`.
- `checkSession` traduce las respuestas a datos y no lanza por ellas: `204` → `authenticated`, `401
  SESSION_EXPIRED` → `anonymous` con `endedBy: 'expiry'` y `401 UNAUTHENTICATED` → `anonymous`. Solo lanza si falla
  la red o el servidor. Así «sin sesión» no es un error, la query no reintenta y `RequireAuth` distingue «sin sesión»
  (redirige) de «no se puede comprobar» (pantalla de arranque con «Reintentar»).
- `useSession`: `useQuery` con `staleTime: Infinity`. La sesión se comprueba una vez al abrir la app y después la
  fijan el login, el logout o la sesión terminada, sin repetir `GET /me` en cada navegación.
- `loginFailure`, `formatCountdown` (872 s → «14:32», 40 s → «0:40») y `lockMinutes` (`Math.ceil(seconds / 60)`) son
  funciones puras con tests propios.

### 2. Rutas y título de cada sección

```tsx
{ path: 'acceso', element: <LoginPage /> },
{ element: <RequireAuth />, children: [{ element: <AppLayout />, children: [
  { index: true, handle: { title: 'Registros' }, element: <PlaceholderPage icon="entries" /> }, …
] }] }
```

- `RequireAuth`:
  - comprobando: `SplashScreen` animada (§6);
  - comprobación en pausa porque el dispositivo no tiene red (TanStack Query pausa la query y la reanuda al volver la
    conexión): `SplashScreen` con «No hay conexión. Comprueba tu red y vuelve a intentarlo.»;
  - error del servidor tras los reintentos: `SplashScreen` con «No se ha podido comprobar tu sesión.» y «Reintentar»;
  - `anonymous`: `<Navigate to="/acceso" replace />`;
  - `authenticated`: `<Outlet />`.
- `LoginPage` usa la misma query: mientras comprueba, la misma pantalla de arranque; con sesión, redirige a `/` con
  `replace`. Al montarse elimina de la caché todas las queries salvo la de la sesión: ya no hay pantallas privadas
  montadas que puedan relanzarlas.
- `/acceso` sigue el estilo de rutas en español (`clases`, `metricas`).
- Cada sección declara su título en `handle.title`. `AppLayout` lo lee con `useMatches()` y lo pinta como `h1` de la
  barra superior, junto al menú «Más opciones». `PlaceholderPage` deja de pintar el `h1`. Así cada pantalla privada
  tiene su barra, con «Cerrar sesión», sin que cada página tenga que acordarse de ponerla.

### 3. Pantalla de acceso (`H9-Acceso-movil`, `H9-Acceso-escritorio`)

- Móvil: cabecera con `BrandMark` (34 px) y `MistakeExample` (la frase tachada en rojo y la corregida con «from»
  marcado, decorativa y oculta a lectores de pantalla); debajo, la tarjeta del formulario pegada a la parte inferior
  (zona del pulgar) y la nota «Tu sesión se mantiene en este dispositivo hasta que la cierres o pasen 30 días sin
  usarla.». `min-height: 100dvh` y zonas seguras.
- Desde 900 px, dos columnas: a la izquierda, sobre blanco, `BrandMark`, la frase a 30 px y el lema «Aprende inglés a
  partir de tus errores.»; a la derecha, la tarjeta de 400 px centrada y la nota.
- Tarjeta: título «Entra en tu cuaderno», el aviso que toque (§4), «Usuario» (`TextField`), «Contraseña»
  (`PasswordField`) y `Button` primario `large` y `fullWidth` «Entrar».
- `PasswordField` (nuevo en `shared/ui`, sobre `Field`): botón de ojo de 44 px dentro del campo,
  `aria-label="Mostrar contraseña"` y `aria-pressed`, que alterna `type="password"` y `type="text"`.
- Formulario nativo con `noValidate`:
  - Usuario: `autoComplete="username"`, `autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}` y
    `maxLength={100}`. Contraseña: `autoComplete="current-password"`, `maxLength={72}` y `enterKeyHint="go"`.
  - Campos vacíos (el usuario sin contar espacios): «Escribe tu usuario» y «Escribe tu contraseña» con `Field`
    (`aria-invalid` y `aria-describedby`), sin llamar a la API y con el foco en el primero vacío. El error de un campo
    desaparece al escribir en él.
  - Enviando: el botón muestra el indicador y «Entrando…» y no admite otro envío.

### 4. Resultado del acceso y avisos (`LoginNotice`)

Un único aviso a la vez, encima de los campos. Cada envío retira el anterior.

| Origen | Aviso | Rol | Después |
|---|---|---|---|
| `204` | — | — | `setQueryData(session, authenticated)` y `navigate('/', { replace: true })`. |
| `401 INVALID_CREDENTIALS` | «Usuario o contraseña incorrectos.» (tono error) | `alert` | Se conserva el usuario, se vacía la contraseña y recibe el foco. Ningún campo se marca como inválido. |
| `429 LOGIN_LOCKED` | Tarjeta oscura «Acceso bloqueado 15 minutos» y «Has fallado 5 veces seguidas. Podrás volver a intentarlo en m:ss.» | `alert` | «Entrar» deshabilitado (también con Intro) hasta que la cuenta atrás llega a cero; entonces el aviso desaparece. |
| Fallo de red (`TypeError`) | «No hay conexión. Comprueba tu red y vuelve a intentarlo.» (tono error) | `alert` | Se conserva lo escrito. |
| Cualquier otra respuesta (`400`, `403`, `5xx`) | «No se ha podido entrar. Inténtalo de nuevo.» (tono error) | `alert` | Se conserva lo escrito. No está en el diseño: usa el estilo del aviso de datos incorrectos. |
| Sesión cerrada (`endedBy: 'logout'`) | «Has cerrado sesión en este dispositivo.» (tono éxito) | `status` | Se muestra al llegar al acceso. |
| Sesión terminada (`endedBy: 'expiry'`) | «Tu sesión ha caducado. Vuelve a entrar para seguir.» (tono pendiente) | `status` | Se muestra al llegar al acceso. |

- `useLogIn` y `useLogOut` usan `networkMode: 'always'`: sin red, TanStack Query pausaría la mutación en vez de
  fallar, y el diseño quiere el aviso de sin conexión al momento.
- Cuenta atrás: `useCountdown` parte de un instante límite (`Date.now() + retryAfterSeconds * 1000`) y se actualiza
  cada segundo, así no se desvía si la pestaña pasa a segundo plano. El texto que cambia cada segundo es
  `aria-hidden`, y el aviso lleva un texto equivalente para lectores de pantalla con los minutos redondeados hacia
  arriba («15 minutos»), que se anuncia una sola vez.
- Los colores de los avisos salen de los tokens (`--color-error-bg`, `--color-success-bg`, `--color-pending-bg`…).
  Los bordes del diseño que no tienen token se añaden a `tokens.css`.

### 5. Cerrar sesión (`H9-Menu-movil`, `H9-Menu-escritorio`)

- Móvil (< 900 px): barra superior del layout con el `h1` de la sección (28 px) y el botón de icono «Más opciones»
  (⋮, 44 px, fondo gris mientras el menú está abierto). Abre un `Menu` anclado arriba a la derecha (248 px) con
  `LogoutMenuItem`: «Cerrar sesión», el icono de salida y «Solo en este dispositivo» debajo.
- Escritorio (≥ 900 px): la barra se coloca al principio de la columna principal, sin el ⋮; `LogoutButton` va al pie
  del menú lateral, bajo el indicador de clase y una línea divisoria, con el estilo de los enlaces de navegación.
- Sin confirmación (decisión del diseño: está dentro de un menú y avisa de que solo afecta a este dispositivo).
- `Menu` (nuevo en `shared/ui`, sin dependencias de features): botón con `aria-haspopup="menu"`, `aria-expanded` y
  `aria-controls`; lista `role="menu"` con elementos `role="menuitem"`. Al abrir, el foco va al primer elemento.
  Flechas, Inicio y Fin mueven el foco; Escape, Tab y un clic fuera lo cierran, y Escape devuelve el foco al botón.
- `useLogOut`: llama a `logOut`. Si va bien, `endSession(queryClient, 'logout')`. Mientras espera, el elemento queda
  deshabilitado. Si falla, cierra el menú y muestra un toast `tone: 'error'`: «No se ha podido cerrar la sesión.
  Comprueba tu conexión e inténtalo de nuevo.».
- `endSession(queryClient, reason)` solo fija la sesión a `{ status: 'anonymous', endedBy: reason }`. `RequireAuth`
  redirige al acceso con `replace` y `LoginPage` vacía el resto de la caché al montarse (§2). No se llama a
  `queryClient.clear()` con pantallas privadas montadas, para que no relancen sus peticiones.
- Las dos ubicaciones son elementos distintos en áreas distintas del grid, y cada breakpoint oculta la que no le toca.
  El elemento del menú solo existe en el DOM con el menú abierto.

### 6. Pantalla de arranque (`H9-Carga-movil`)

- `SplashScreen` (nuevo en `shared/ui`): `role="status"` y `aria-label="Cargando Lessoner"`; el icono de la app (el de
  `public/icon.svg`, 96 px) y «Lessoner.» en `--font-display` a 32 px.
- Animación del diseño: el icono aparece (escala 0,86 → 1 y opacidad, 420 ms); las letras suben 14 px una a una
  (420 ms, 45 ms entre letras, desde los 250 ms); el marcador amarillo sube desde la base del punto con un pequeño rebote (400 ms, a los 900 ms,
  `cubic-bezier(.34, 1.56, .64, 1)`), de modo que todo termina a los 1,3 s. El resto, con `cubic-bezier(.2, .8, .2, 1)`.
- El indicador de carga (24 px, girando) solo aparece si la comprobación pasa de 1,3 s. Se controla con un
  temporizador de React y no con un retraso de CSS, para que funcione igual con movimiento reducido y en los tests.
- En lugar del indicador puede mostrar un mensaje y una acción: sin conexión, o error con «Reintentar» (§2).
- Se espera a que la animación termine: si la sesión se comprueba antes de 1,3 s, la pantalla de arranque se mantiene
  hasta entonces; si tarda más, sigue (con el indicador) hasta que llegue. Lo decide `useSplashAnimationPending`
  (`shared/ui/splash.ts`), que solo retiene una pantalla de arranque que ya se mostraba al montar: con la sesión ya
  en caché (p. ej. al pasar de `/acceso` a la app) no vuelve a aparecer. Con movimiento reducido no hay espera.
- Con `prefers-reduced-motion: reduce`, `animation: none` en todas sus piezas: el logotipo aparece completo y el
  indicador no gira. La regla global de `base.css` no basta aquí, porque no anula los retrasos de las letras.

### 7. Movimiento en el resto de la feature

El diseño deja estas animaciones al frontend. Se proponen sobrias, con tokens nuevos en `tokens.css`:
`--motion-fast: 120ms`, `--motion-base: 200ms` y `--ease-out: cubic-bezier(.2, .8, .2, 1)` (la curva de la carga).

- Avisos del acceso y errores de los campos: entran con opacidad y 4 px de desplazamiento hacia abajo
  (`--motion-base`). Salen sin animación.
- Cambios de estado del formulario («Entrar» ↔ «Entrando…», mostrar u ocultar la contraseña): sin transición; el
  indicador del botón ya gira.
- Menú «Más opciones»: aparece con opacidad y escala 0,96 → 1 desde la esquina del botón (`--motion-fast`); se
  cierra al instante. El fondo del botón ⋮ cambia con una transición de `--motion-fast`.
- Paso de la pantalla de arranque al acceso o a la app: el contenido entra con un fundido de opacidad
  (`--motion-base`), para no cortar en seco tras el logotipo animado.
- Con `prefers-reduced-motion: reduce` no se anima nada: la regla de `base.css` deja las duraciones en 0,01 ms y
  ninguna de estas animaciones tiene retraso.

### 8. Sesión terminada durante el uso (manejo global de `401`)

`createQueryClient` registra `QueryCache({ onError })` y `MutationCache({ onError })`. Si `isSessionEnded(error)`
(`ApiError` con `status` 401 y `code` `UNAUTHENTICATED` o `SESSION_EXPIRED`), llama a
`endSession(queryClient, 'expiry')`: `RequireAuth` lleva al acceso, que muestra el aviso de sesión caducada. Con la
app abierta, cualquiera de los dos códigos significa que la sesión ha terminado (caducidad, rotación de la contraseña
o cierre desde otra pestaña), así que se avisa igual. `src/app` importa del `index.ts` de `auth`, como compositor de
features, sin romper la regla de no importar ficheros internos.

Se distingue por `code` y no solo por el estado HTTP, para que el `401 INVALID_CREDENTIALS` del login no cuente como
sesión terminada.

Alternativa descartada: hacerlo en un middleware de `apiClient`. `shared` no puede depender de una feature, y el
middleware no tiene acceso al `QueryClient` ni al router.

### 9. CSRF en `apiClient`

Un middleware `csrfHeader` en `src/shared/api/client.ts` lee la cookie `XSRF-TOKEN` (`document.cookie`, con
`decodeURIComponent`) y añade `X-XSRF-TOKEN` a los métodos que modifican. Va en `shared` porque lo necesitarán todas
las mutaciones futuras, no solo las de `auth`. No hace falta pedir el token antes: `RequireAuth` y `LoginPage` siempre
consultan `GET /api/auth/me` primero, y esa respuesta fija la cookie.

### 10. Tests y mocks

- `authHandlers` (MSW) devuelve respuestas tipadas con `schema.d.ts`, para que un cambio del contrato rompa la
  compilación de los mocks: sesión iniciada, sin sesión, sesión caducada, login correcto, incorrecto, bloqueado, fallo
  de red y logout.
- Una utilidad de render en `src/shared/test` con un `QueryClient` sin reintentos y `ToastProvider`, y los tests de
  ruta con `createMemoryRouter(routes)`.
- La cuenta atrás y el indicador de la pantalla de arranque se prueban con temporizadores falsos de Vitest.
- `App.test.tsx` y `AppLayout.test.tsx` registran `GET /api/auth/me` con `204`. Si no, MSW falla por petición sin
  handler.

## Risks / Trade-offs

- [La spec del contrato depende de la rama de la `[BE]`] → El primer paso sincroniza con `npm run api:sync` desde esa
  rama. Si cambia antes de mergearse, se vuelve a sincronizar. La PR de la `[FE]` se apila o espera a que exista la
  spec.
- [La barra superior pasa a ser del layout] Las páginas futuras que necesiten acciones propias en la barra (p. ej.
  «Buscar» y «Filtrar» en Registros) tendrán que declararlas para el layout. → Se resolverá con su historia; aquí solo
  hace falta el título y «Más opciones».
- [Error al entrar que no recoge el diseño (`5xx`, `403`)] → Texto propio con el estilo del aviso de datos
  incorrectos. Un `403` por CSRF renueva la cookie en la propia respuesta, así que «Inténtalo de nuevo» funciona.
- [Comprobación de la sesión que falla al abrir la app] El diseño no la recoge. → Pantalla de arranque con el mensaje
  y «Reintentar», sin pantallas nuevas.
- [Peticiones en paralelo que reciben `401` a la vez] → `endSession` es idempotente: fijar la sesión terminada varias
  veces da el mismo resultado.

## Open Questions

Ninguna. El diseño aprobado de reinalx/mic-lessoner#10 resuelve las de la propuesta anterior: dónde va «Cerrar
sesión» y sin confirmación, mostrar la contraseña, la carga inicial, los textos y no mostrar el usuario.
