# Features

Screaming architecture: el código se organiza por funcionalidad de negocio, no por tipo técnico.

| Feature          | Qué contiene                                                        |
| ---------------- | ------------------------------------------------------------------- |
| `auth`           | Acceso, cierre de sesión y protección de rutas.                     |
| `entries`        | Registro, edición, listado y detalle de errores y mejoras.          |
| `class-sessions` | Sesiones de clase: iniciar, sesión activa, finalizar e historial.   |
| `tags`           | Etiquetas: catálogo, selector y gestión.                            |
| `metrics`        | Métricas de evolución.                                              |
| `practice`       | Apartado «Tests»: resumen de repaso y aviso «te toca repasar».      |
| `settings`       | Ajustes: apartados por secciones, menú de la cuenta y vuelta atrás. |

Dentro de cada feature, la estructura crece según se necesite: `components/`, `hooks/` (queries y mutations de
TanStack Query), `api/` (llamadas con `apiClient`), `pages/` (rutas) y `model/` (tipos y lógica pura). Una
feature expone lo que usan otras desde su `index.ts`; nada importa ficheros internos de otra feature.

Lo que no pertenece a ninguna feature vive en `src/shared` (cliente de la API, UI base, utilidades de test) y
el arranque de la app en `src/app` (providers, router y layout).

## Refrescar lo que sale de las entradas

Cuando se guarda, cambia o elimina una entrada, se refresca todo lo que muestra entradas o datos que salen de ellas:

- Las consultas de `entries` cuelgan de `entriesQueryKeys.all` (`['entries', …]`).
- Las de otras features que muestren entradas o datos derivados (contadores, resúmenes, métricas) declaran
  `meta: { dependsOn: ['entries'] }`.
- Toda mutación que cree, cambie o elimine entradas llama a `invalidateDependentQueries(queryClient, 'entries')`
  (`@/shared/api/dependentQueries`) sin esperarla.
- Una vista muestra el esqueleto solo mientras no tiene datos (`isPending`), no mientras refresca (`isFetching`).
- Lo que depende de las clases (p. ej. el aviso de repaso) declara `meta: { dependsOn: ['class-sessions'] }`, y
  empezar o terminar una clase llama a `invalidateDependentQueries(queryClient, 'class-sessions')`.
