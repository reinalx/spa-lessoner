## 1. Imagen

- [ ] 1.1 `Dockerfile`, `.dockerignore` y `Caddyfile`, como en el diseño.
- [ ] 1.2 `.github/scripts/smoke-test.sh`, con un backend simulado: arranque sin él, proceso sin root, `/healthz`, enlace
      directo, `/api` al backend, `404` en `assets/`, cachés, las tres combinaciones de redirección, CSP, y HSTS una sola vez y
      solo con HTTPS. Limpia sus contenedores también si falla.
- [ ] 1.3 Comprobar que el script falla si se quita `route` y si `assets/` devuelve `index.html`.

## 2. CI

- [ ] 2.1 `verify` guarda `dist` como artefacto.
- [ ] 2.2 Job `image` en `ubuntu-latest` y `ubuntu-24.04-arm`: construye con ese `dist` y ejecuta el script.
- [ ] 2.3 Job `publish`, solo en `push` a `main` y con `needs: [verify, image]`: las dos arquitecturas, `latest` y el commit,
      con `packages: write` solo ahí.
- [ ] 2.4 `cancel-in-progress` solo en PRs.

## 3. Documentación

- [ ] 3.1 README: imagen, etiquetas, las dos variables, cómo construirla en local y el aviso sobre la CSP.

## 4. Comprobaciones con el backend real

- [ ] 4.1 Iniciar sesión y recorrer todas las pantallas en Chrome, a 390 px y en escritorio, sin violaciones de la CSP.
- [ ] 4.2 Instalar la app, cambiar la imagen por otra versión y comprobar el aviso y la actualización.
- [ ] 4.3 Sustituir el contenedor del backend y comprobar que la API vuelve sin reiniciar la SPA; con él parado, que la app
      muestra su error habitual.
- [ ] 4.4 `npm run lint && npm run typecheck && npm test && npm run build` y los jobs `image` en verde.

## 5. Tras el merge

- [ ] 5.1 El usuario hace público el paquete en GitHub (irreversible).
- [ ] 5.2 Descargar `latest` sin iniciar sesión, en Intel y en ARM, y comprobar que coincide con la etiqueta del commit.
