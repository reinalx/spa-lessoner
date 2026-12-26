## Why

Para que cada uno aloje su Lessoner con Docker Compose (reinalx/ops-lessoner#17) hace falta una imagen que sirva la app y la
API bajo la misma dirección, y que lleve de la dirección corta, `http://lessoner`, a la que tiene HTTPS.

Issue: reinalx/spa-lessoner#26. Es una tarea de la épica reinalx/mic-lessoner#78, sin historia de usuario ni diseño: no
cambia ninguna pantalla.

## What Changes

- Imagen Docker para Intel (`amd64`) y ARM (`arm64`), sin privilegios de root, con la app y un servidor web (Caddy) que
  reenvía `/api` al backend.
- Redirección a la dirección HTTPS completa, si se configura. Sin configurarla, como en el modo sin Tailscale, no redirige.
- Cabeceras de seguridad (CSP, y HSTS solo con HTTPS) y caché pensada para que las actualizaciones lleguen a la app instalada.
- Cada merge a `main` con la CI en verde la publica en `ghcr.io/reinalx/spa-lessoner`, con las etiquetas `latest` y el commit.
- La CI arranca la imagen y comprueba rutas, redirecciones, caché y cabeceras, en cada PR y antes de publicar.

## Capabilities

### New Capabilities

- `container-image`: qué ofrece la imagen de la SPA, cómo se configura y cuándo se publica.

### Modified Capabilities

Ninguna.

## Impact

- Nuevos: `Dockerfile`, `.dockerignore`, `Caddyfile` y `.github/scripts/smoke-test.sh`.
- Cambian: `.github/workflows/ci.yml` y `README.md`. No cambia nada en `src/`.
- Contrato con reinalx/mic-lessoner#177: puerto `8080`, comprobación de salud en `/healthz` y las variables
  `LESSONER_BACKEND` y `LESSONER_PUBLIC_HOST`.
- **Paso manual del usuario, una sola vez**: tras la primera publicación, hacer público el paquete en GitHub. Nace privado
  y no se puede volver atrás.

**Fuera de alcance:** la imagen del backend (reinalx/mic-lessoner#80), Docker Compose y Tailscale
(reinalx/mic-lessoner#177) y cambiar cuándo o cómo avisa la app de una versión nueva.
