## Why

La SPA abre directamente las secciones privadas y no sabe si hay sesión. La historia
[reinalx/mic-lessoner#9](https://github.com/reinalx/mic-lessoner/issues/9) pide entrar con credenciales, cerrar sesión
desde cualquier pantalla y que, sin sesión, todo lleve al acceso. Esta subtarea,
[reinalx/spa-lessoner#4](https://github.com/reinalx/spa-lessoner/issues/4), lo implementa en la SPA sobre el contrato
que define la `[BE]` [reinalx/mic-lessoner#11](https://github.com/reinalx/mic-lessoner/issues/11) (change
`11-acceso-sesion`).

- Propuesta funcional acordada:
  [reinalx/mic-lessoner#9](https://github.com/reinalx/mic-lessoner/issues/9#issuecomment-6149157544). Un único
  usuario, sin perfil ni nombre visible; la contraseña se rota por configuración en el backend.
- Diseño aprobado: [Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página **#9
  Acceso y cierre de sesión** (reinalx/mic-lessoner#10, decisiones en
  [su comentario](https://github.com/reinalx/mic-lessoner/issues/10#issuecomment-6149158790)).

## What Changes

- Feature `auth` con:
  - la pantalla de acceso en `/acceso`, con sus estados y avisos del diseño: campos vacíos, entrando, datos
    incorrectos, bloqueo con cuenta atrás, sin conexión, sesión cerrada y sesión caducada;
  - el botón para mostrar la contraseña;
  - la comprobación de la sesión (`GET /api/auth/me`) con la pantalla de arranque animada mientras dura;
  - el inicio y el cierre de sesión (`POST /api/auth/login` y `POST /api/auth/logout`);
  - el guard de rutas privadas y las acciones «Cerrar sesión».
- Layout: barra superior en móvil con el título de la sección y el menú «Más opciones» (⋮), que contiene «Cerrar
  sesión»; en escritorio, «Cerrar sesión» al pie del menú lateral. Sin confirmación.
- Router: `/acceso` es pública y todo lo demás, incluido el layout, va detrás del guard. Cada sección declara su
  título para la barra superior.
- Manejo global de la sesión terminada: si una petición responde `401 UNAUTHENTICATED` o `401 SESSION_EXPIRED`, se
  vuelve al acceso con el aviso de sesión caducada y se descartan los datos en caché.
- `apiClient` envía la cabecera CSRF `X-XSRF-TOKEN`, leída de la cookie `XSRF-TOKEN`, en las peticiones que
  modifican.
- `shared/ui`: iconos nuevos, `PasswordField`, `Menu`, `SplashScreen` y tokens de movimiento para unas animaciones
  sobrias que respetan `prefers-reduced-motion`.
- Contrato sincronizado (`npm run api:sync` contra la rama de la `[BE]`): `openapi.yml` y `schema.d.ts`.

## Capabilities

### New Capabilities
- `auth`: comprobación de la sesión, acceso, guard de rutas, sesión terminada y cierre de sesión en la SPA.

### Modified Capabilities
<!-- No hay specs previas en openspec/specs/. -->

## Impact

- `src/features/auth/` (nueva), `src/app/router.tsx`, `src/app/queryClient.ts`, `src/app/layout/`,
  `src/app/PlaceholderPage.tsx` (el título pasa a la barra del layout), `src/shared/api/` (cliente, `openapi.yml` y
  `schema.d.ts`) y `src/shared/ui/` (`Icon`, `PasswordField`, `Menu`, `SplashScreen` y `tokens.css`).
- Tests: `App.test.tsx` y `AppLayout.test.tsx` necesitan mocks de MSW de `GET /api/auth/me`, porque toda la app pasa a
  depender de la sesión.
- Depende de que la `[BE]` publique la spec del contrato `auth`. Mientras el backend no esté listo, se trabaja contra
  handlers de MSW de ese contrato.

## Fuera de alcance

- Mostrar el nombre del usuario, perfil, gestión de usuarios y cambiar o recuperar la contraseña.
- Volver a la pantalla que se pidió antes del acceso: el criterio pide entrar a la pantalla principal.
- Casilla «Recordarme»: la sesión siempre se mantiene 30 días sin uso, y eso lo decide el backend.
- «Buscar» y «Filtrar» de la barra superior y el resto del contenido de Registros que aparece en `H9-Menu-movil` y
  `H9-Menu-escritorio`: son de las historias de registros.
- Conservar la cuenta atrás del bloqueo al recargar la página: el backend la vuelve a dar en el siguiente intento.
- Modo de desarrollo en el navegador con MSW: el repo aún no lo tiene. Los handlers del contrato quedan en la feature
  para los tests y para reutilizarlos.
- Ver o cerrar las sesiones de otros dispositivos.
