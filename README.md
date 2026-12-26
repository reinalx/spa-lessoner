# spa-lessoner

[![CI](https://github.com/reinalx/spa-lessoner/actions/workflows/ci.yml/badge.svg)](https://github.com/reinalx/spa-lessoner/actions/workflows/ci.yml)

SPA de **Lessoner**, una app personal para aprender inglés a partir de los errores. Pensada sobre todo para el
móvil, para usarla durante la clase.

- Backlog: [Lessoner Project](https://github.com/users/reinalx/projects/4)
- Backend y contrato de API: [`mic-lessoner`](https://github.com/reinalx/mic-lessoner)
- Cómo trabajamos: [CONTRIBUTING.md](CONTRIBUTING.md)

## Stack

React + TypeScript + Vite, React Router, TanStack Query, cliente tipado con `openapi-fetch` a partir del
contrato OpenAPI, Vitest + Testing Library + MSW, ESLint + Prettier.

## Requisitos

- Node 22 (`.nvmrc`)

## Arrancar en local

```bash
npm ci
npm run dev
```

La app queda en `http://localhost:5173`. Las llamadas a `/api` se redirigen al backend. Para usar otro puerto:

```bash
API_PROXY_TARGET=http://localhost:8081 npm run dev
```

## Scripts

| Script                            | Qué hace                                                                                                          |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                                                                                            |
| `npm run build`                   | Typecheck y build de producción en `dist/`                                                                        |
| `npm run lint` / `npm run format` | ESLint (con reglas que usan los tipos) / Prettier                                                                 |
| `npm run typecheck`               | TypeScript en modo estricto                                                                                       |
| `npm test`                        | Vitest                                                                                                            |
| `npm run api:sync`                | Agrupa la spec de `../mic-lessoner` (o `MIC_LESSONER_DIR`) en `src/shared/api/openapi.yml` y genera `schema.d.ts` |

## Imagen Docker

Sirve la app y reenvía `/api` al backend en el puerto `8080`, con la comprobación de salud en `/healthz`. No
gestiona certificados: el HTTPS lo pone lo que tenga delante (Tailscale), que indica el protocolo en
`X-Forwarded-Proto`.

Cada merge a `main` con la CI en verde publica `ghcr.io/reinalx/spa-lessoner` para `amd64` y `arm64`, con las
etiquetas `latest` y el commit.

| Variable               | Por defecto    | Qué es                                                                                                                                                                                 |
| ---------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LESSONER_BACKEND`     | `backend:8080` | Dirección del backend dentro de Docker                                                                                                                                                 |
| `LESSONER_PUBLIC_HOST` | sin definir    | Solo el nombre (`lessoner.<tailnet>.ts.net`), sin `https://` ni barra final. Si se define, todo lo que no llegue por HTTPS y con ese nombre se redirige a él; sin ella, no se redirige |

Para construirla y comprobarla en local:

```bash
npm run build
docker build -t spa-lessoner .
.github/scripts/smoke-test.sh spa-lessoner
```

> La imagen aplica una CSP que solo permite recursos del propio origen. El servidor de desarrollo no la aplica:
> un recurso de otro dominio, un `data:` o un script en línea solo fallaría en producción.

## Estructura

```
src/
├── app/        # arranque: providers, router, queryClient
├── features/   # una carpeta por funcionalidad de negocio (ver features/README.md)
└── shared/     # api (contrato, tipos, cliente), test (Vitest + MSW)
```

## Herramientas para agentes

- **OpenSpec** (`openspec/`): specs y changes. Ver CLAUDE.md.
- **OpenLore**: índice local del código para Claude Code. Se instala en cada máquina y no se versiona:
  `openlore install --agent claude-code --repo-only`. Después, mueve los hooks `SessionStart` y
  `UserPromptSubmit` que añade a `.claude/settings.json` a `.claude/settings.local.json`, porque llevan rutas de
  tu máquina.

## Licencia

[PolyForm Noncommercial 1.0.0](LICENSE.md): puedes ver, usar, modificar y compartir el código para fines no comerciales. El uso comercial no está permitido.
