# Cómo contribuir a la SPA de Lessoner

El backlog, los estados del tablero, el formato de ramas y PRs, las PRs apiladas y la regla de que **toda PR la
aprueba y mergea un humano** son comunes a los dos repos y están en el
[CONTRIBUTING de `mic-lessoner`](https://github.com/reinalx/mic-lessoner/blob/main/CONTRIBUTING.md).

Lo específico de este repo:

- Aquí solo viven las subtareas `[FE]`. Sus historias, épicas y diseños están en `mic-lessoner`. En el cuerpo de
  la PR, `Closes #<nº>` cierra la subtarea de este repo.
- Antes de pasar una PR a revisión: `npm run lint && npm run typecheck && npm test && npm run build`.
- Contrato de API: la subtarea `[BE]` publica primero la spec. Para usarla, sincroniza con `npm run api:sync`
  (con `mic-lessoner` clonado al lado, o en `MIC_LESSONER_DIR`) y commitea `src/shared/api/openapi.yml` y
  `schema.d.ts`. Mientras el endpoint no exista en el backend, se trabaja contra mocks de MSW.
- Dependencias de npm: el `.npmrc` del repo fija el registro público, para que el `package-lock.json` sea
  reproducible en la CI aunque tengas configurado un registro corporativo.
