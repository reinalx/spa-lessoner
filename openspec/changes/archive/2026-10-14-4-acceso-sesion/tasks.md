## 1. Contrato y cliente

- [x] 1.1 Sincronizar el contrato `auth` con `npm run api:sync`, con `mic-lessoner` en la rama de la `[BE]`
  reinalx/mic-lessoner#11, y commitear `openapi.yml` y `schema.d.ts`. Verificar que `schema.d.ts` incluye
  `/auth/login`, `/auth/logout` y `/auth/me` con `204`, `LoginLockedProblem` y `details` en `Problem`, y que
  `npm run typecheck` pasa.
- [x] 1.2 Middleware `csrfHeader` en `src/shared/api/client.ts` (design.md §9). Verificar en `client.test.ts` que
  `POST` lleva `X-XSRF-TOKEN` con el valor de la cookie y `GET` no.

## 2. Piezas de `shared/ui`

- [x] 2.1 Tokens de movimiento (`--motion-fast`, `--motion-base`, `--ease-out`) y los colores de borde de los avisos
  en `tokens.css`, e iconos `logout`, `more`, `eye`, `eyeOff`, `alert`, `lock` y `offline` en `Icon.tsx`, con los
  trazos de las mesas `H9-*`. Verificar con `npm run typecheck` y revisión visual en 2.4.
- [x] 2.2 `PasswordField` sobre `Field`, con el botón «Mostrar contraseña» (`aria-pressed`) de `H9-Acceso-movil`.
  Verificar con Testing Library: alterna `type` y `aria-pressed`, y conserva `aria-invalid` y `aria-describedby` con
  error.
- [x] 2.3 `Menu` (design.md §5) con la animación de §7. Verificar con Testing Library: `aria-haspopup`,
  `aria-expanded` y `aria-controls`; foco en el primer elemento al abrir; flechas, Escape (devuelve el foco) y clic
  fuera.
- [x] 2.4 `SplashScreen` de `H9-Carga-movil` (design.md §6), con mensaje y acción opcionales. Verificar con
  temporizadores falsos que el indicador no está antes de 1,3 s y sí después, que el mensaje sustituye al indicador y,
  en el navegador con movimiento reducido emulado, que no hay animación.
- [x] 2.5 Exportar las piezas nuevas en `src/shared/ui/index.ts`.

## 3. Feature `auth`: datos y reglas

- [x] 3.1 `testing/authHandlers.ts`, con handlers de MSW tipados con `schema.d.ts` para cada respuesta del contrato
  (design.md §10). Verificar que `npm run typecheck` falla si una respuesta no encaja con el esquema (comprobado en
  local y revertido).
- [x] 3.2 `api/authApi.ts`, `model/session.ts`, `model/loginFailure.ts` y `model/countdown.ts` (design.md §1).
  Verificar con tests unitarios: `204` → `authenticated`; `401 SESSION_EXPIRED` → `anonymous` con `endedBy: 'expiry'`;
  `401 UNAUTHENTICATED` → `anonymous`; `5xx` lanza; `isSessionEnded` acepta `UNAUTHENTICATED` y `SESSION_EXPIRED` pero
  no `INVALID_CREDENTIALS`; `loginFailure` clasifica `401`, `429` (con sus segundos), `TypeError` y el resto;
  `formatCountdown(872)` → «14:32», `formatCountdown(40)` → «0:40» y `lockMinutes(900)` → 15.
- [x] 3.3 Hooks `useSession`, `useLogIn`, `useLogOut` (`networkMode: 'always'`) y `useCountdown` (design.md §1, §4 y
  §5). `useCountdown` se verifica con temporizadores falsos; el resto, con los tests de componentes de 4.x.

## 4. Feature `auth`: pantallas y componentes

- [x] 4.1 `RequireAuth` (design.md §2) sobre `SplashScreen`. Verificar con Testing Library + MSW: pantalla de arranque
  mientras `GET /me` está pendiente; redirección a `/acceso` sin historial con `401`; aviso de sesión caducada con
  `SESSION_EXPIRED`; contenido con `204`; aviso de sin conexión con la query en pausa; y error con «Reintentar» que
  vuelve a consultar.
- [x] 4.2 `LoginPage`, `LoginForm`, `MistakeExample` y `LoginNotice` según `H9-Acceso-movil` y `H9-Acceso-escritorio`
  (design.md §3 y §4) y la animación de los avisos (§7). Verificar con tests, uno por mesa de trabajo:
  `H9-AccesoCamposVacios-movil` (mensajes, `aria-invalid`, foco y sin llamar a la API), `H9-AccesoEntrando-movil`
  («Entrando…» y sin segundo envío), `H9-AccesoIncorrectas-movil` (aviso, contraseña vacía y con foco, sin campos
  inválidos), `H9-AccesoBloqueado-movil` (cuenta atrás «15:00» → «14:32», envío bloqueado también con Intro y
  desbloqueo a cero con temporizadores falsos), `H9-AccesoSinConexion-movil` (aviso y campos conservados),
  `H9-SesionCerrada-movil` y `H9-SesionCaducada-movil` (avisos según `endedBy`). Además: acceso correcto a Registros,
  error `500` con su texto, redirección a `/` si ya hay sesión, envío con Intro, atributos de autocompletado y que al
  montarse vacía la caché salvo la sesión.
- [x] 4.3 `LogoutMenuItem` (`H9-Menu-movil`) y `LogoutButton` (`H9-Menu-escritorio`) sobre `useLogOut`. Verificar con
  tests: `204` → acceso con «Has cerrado sesión en este dispositivo.» y sin datos privados en caché; elemento
  deshabilitado mientras espera; fallo → toast de error sin salir de la pantalla.
- [x] 4.4 `index.ts` de `auth` con lo que usan `src/app` y los tests. Verificar que nada fuera de la feature importa
  sus ficheros internos (`grep -r "features/auth/" src --include=*.ts* | grep -v "src/features/auth"` vacío).

## 5. Integración en la app

- [x] 5.1 Router con `/acceso` público, `RequireAuth` envolviendo `AppLayout` y `handle.title` en cada sección; quitar
  el `h1` de `PlaceholderPage` (design.md §2). Verificar con `AppLayout.test.tsx` y `App.test.tsx` actualizados con
  `authHandlers` (el `h1` de cada sección sigue ahí) y con un test nuevo: `/metricas` sin sesión lleva al acceso.
- [x] 5.2 Barra superior del layout en móvil con el `h1` y el `Menu` «Más opciones» con `LogoutMenuItem`
  (`H9-Menu-movil`), y `LogoutButton` al pie del menú lateral en escritorio (`H9-Menu-escritorio`), con
  `grid-template-areas` (design.md §5). Verificar con tests de que «Más opciones» y «Cerrar sesión» están en todas las
  secciones, y de que el elemento del menú solo existe con el menú abierto.
- [x] 5.3 Manejo global de la sesión terminada en `createQueryClient` (design.md §8). Verificar con un test en el que
  una query de una sección responde `401 SESSION_EXPIRED` y se acaba en `/acceso` con el aviso de sesión caducada, otro
  igual con `401 UNAUTHENTICATED`, y otro en el que el `401 INVALID_CREDENTIALS` del login no redirige ni vacía la
  caché. Mantener `queryClient.test.ts` en verde.
- [x] 5.4 Fundido de entrada del acceso y del layout tras la pantalla de arranque (design.md §7). Verificar en la
  revisión visual de 6.1.

## 6. Verificación y cierre

- [x] 6.1 Revisión visual a 390 px y a 1280 px con `npm run dev` y el backend de la `[BE]` (o los handlers), comparando
  con cada mesa de trabajo `H9-*`: carga, acceso y sus estados, menú «Más opciones», cierre de sesión en móvil y en
  escritorio, sesión caducada y error al comprobar la sesión. Sin desplazamiento horizontal, «Entrar» visible con el
  teclado abierto y, con movimiento reducido emulado, sin animaciones.
- [x] 6.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de definición de hecho
  de reinalx/spa-lessoner#4 actualizado. El estado «vacío» no aplica: la feature no tiene listados.
