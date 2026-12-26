## Context

- `npm run build` genera `dist/`: ficheros con hash en `assets/` y, sin hash, `index.html`, `sw.js`, `workbox-*.js`, el
  manifiesto y los iconos. No hay scripts en línea, `data:` ni recursos de otros dominios.
- La SPA llama a `/api` en su mismo origen. En desarrollo lo resuelve el proxy de Vite.
- El usuario decide cuándo actualizar (`UpdatePrompt`): el navegador compara `sw.js` al abrir la app.
- El código de Tailscale atiende el nombre corto por HTTP y siempre envía `X-Forwarded-Proto` (`http` o `https`), pisando el
  que traiga el cliente.

Prototipo probado en local (ARM), con el backend de reinalx/mic-lessoner#179 al lado:

| Comprobación | Resultado |
|---|---|
| Iniciar sesión y abrir Registros en el navegador | funciona, sin bloqueos de la CSP |
| *Service worker* en Chrome | se activa y guarda los 20 ficheros |
| Cambiar la imagen por otra versión y volver a abrir | aparece «Hay una versión nueva de Lessoner» |
| `http://lessoner/clases?a=1` | `302` a `https://lessoner.red.ts.net/clases?a=1` |

El navegador integrado de Claude Code no registra *service workers*, tampoco sin cabeceras: para esto, Chrome.

## Goals / Non-Goals

**Goals:**
- Publicar exactamente el build que ha pasado la CI.
- Que toda la configuración quepa en dos variables.

**Non-Goals:**
- Que Caddy gestione certificados: lo hace Tailscale.
- Resolver el acceso desde internet: la app no se expone.

## Decisions

### 1. Caddy

`FROM caddy:2-alpine`, con `COPY dist /srv` y `COPY Caddyfile /etc/caddy/Caddyfile`, `USER 10001:10001`, puerto `8080` y
`HEALTHCHECK` con `wget` a `/healthz`. El build se copia, no se repite dentro, y no hay ningún `RUN`: construir para la otra
arquitectura no necesita emulación. `.dockerignore` lo excluye todo menos `dist` y `Caddyfile`.

Alternativa descartada: nginx. Resuelve el nombre del backend una sola vez, al arrancar: no arranca si el backend aún no
está y deja de encontrarlo si Docker le cambia la IP al actualizarlo. Evitarlo complica la configuración.

### 2. `Caddyfile`

```caddyfile
{
  admin off
  auto_https off
  persist_config off
  servers {
    trusted_proxies static private_ranges
  }
}

:8080 {
  header {
    Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    X-Content-Type-Options nosniff
    Referrer-Policy no-referrer
    defer
  }
  @https header X-Forwarded-Proto https
  header @https >Strict-Transport-Security "max-age=31536000"
  encode zstd gzip

  route {
    respond /healthz 200

    @otherAddress `{env.LESSONER_PUBLIC_HOST} != "" && ({header.X-Forwarded-Proto} != "https" || {host} != {env.LESSONER_PUBLIC_HOST})`
    redir @otherAddress https://{env.LESSONER_PUBLIC_HOST}{uri} 302

    reverse_proxy /api/* {$LESSONER_BACKEND:backend:8080}

    root * /srv
    handle /assets/* {
      @found file
      header @found Cache-Control "public, max-age=31536000, immutable"
      file_server
    }
    handle {
      header Cache-Control no-cache
      try_files {path} /index.html
      file_server
    }
  }
}
```

- **`route` fija el orden.** Sin él, Caddy redirige antes de responder a `/healthz`, y Docker daría el contenedor por caído.
- **Un fichero de `assets/` que no existe da `404`.** Si devolviera `index.html`, como el resto de rutas, el navegador
  guardaría durante un año una página en lugar de un script.
- **`no-cache` no impide guardar:** obliga a preguntar si hay cambios. `sw.js` e `index.html` llegan siempre al día.
- **`defer` y `>`** ponen las cabeceras al final y sustituyen las del backend, que también envía HSTS: así no salen repetidas.
- **`trusted_proxies`** conserva el protocolo que indica Tailscale al reenviar la petición al backend.

### 3. Dirección pública

`LESSONER_PUBLIC_HOST` es solo el nombre (`lessoner.<tailnet>.ts.net`), sin `https://` ni barra final: con una URL, una
barra de más provocaría un bucle de redirecciones. Si está definida, se redirige todo lo que no llegue por HTTPS y con ese
nombre, conservando la ruta.

La redirección es temporal (`302`). Una permanente se quedaría guardada en el navegador y seguiría llevando a la dirección
antigua si cambia el nombre.

`LESSONER_BACKEND` es la dirección del backend dentro de Docker, por defecto `backend:8080`.

### 4. CSP

`default-src 'self'` cubre scripts, estilos, fuentes, imágenes, manifiesto, *service worker* y llamadas a la API. No hace
falta `unsafe-inline`: React aplica los `style={…}` desde JavaScript, y la CSP no lo bloquea.

### 5. CI

Los mismos jobs que reinalx/mic-lessoner#80:

| Job | Cuándo | Qué hace |
|---|---|---|
| `verify` | siempre | Lo de hoy y guarda `dist` como artefacto. |
| `image` | siempre, en `ubuntu-latest` y `ubuntu-24.04-arm` | Construye la imagen con ese `dist` y ejecuta `smoke-test.sh`. |
| `publish` | solo en `push` a `main` | Construye para las dos arquitecturas y publica `latest` y `${{ github.sha }}`. |

- `smoke-test.sh` usa `curl` y un backend simulado con la propia imagen (`caddy respond`), así que no depende de la del backend.
- `packages: write` solo en `publish`, con el `GITHUB_TOKEN` del workflow. No hay secretos nuevos.
- `cancel-in-progress` pasa a valer solo para las PRs, para que `latest` no retroceda ni se corte una publicación.

## Risks / Trade-offs

- [Un cambio futuro que use un recurso externo o un script en línea quedaría bloqueado por la CSP solo en producción, porque
  Vite no la aplica] → Se recorren todas las pantallas con la imagen antes de cerrar la tarea, y el README lo avisa.
- [Una app abierta durante días sin recargar no busca versiones nuevas] → Es el comportamiento actual y queda fuera de alcance.
- [Con el backend parado, `/api` responde `502` sin Problem Details] → Comprobar que la app muestra su error habitual.
- [Hacer público el paquete es irreversible] → Lo hace el usuario a mano. La imagen solo lleva el build de un repo ya público.

## Migration Plan

1. Mergear. La CI publica la primera imagen, privada.
2. El usuario la hace pública en la configuración del paquete en GitHub.
3. Comprobar la descarga sin iniciar sesión.

Para volver atrás basta con usar la imagen de un commit anterior.

## Open Questions

Ninguna.
