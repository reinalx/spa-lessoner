## Why

La historia [reinalx/mic-lessoner#48](https://github.com/reinalx/mic-lessoner/issues/48) pide crear, renombrar y
eliminar etiquetas. Hoy la SPA solo elige etiquetas del catálogo y la sección «Etiquetas» es un «Todavía no está
disponible». Esta subtarea, [reinalx/spa-lessoner#16](https://github.com/reinalx/spa-lessoner/issues/16), lo lleva a la
SPA según la [propuesta funcional acordada](https://github.com/reinalx/mic-lessoner/issues/48#issuecomment-7390294882) (v2)
y el diseño aprobado ([reinalx/mic-lessoner#49](https://github.com/reinalx/mic-lessoner/issues/49)), página
[#48 Gestionar mis etiquetas](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h48) del canvas «Lessoner · Sistema
visual». Usa el contrato que define la `[BE]` [reinalx/mic-lessoner#50](https://github.com/reinalx/mic-lessoner/issues/50)
(change `50-gestionar-etiquetas`).

## What Changes

- **Crear desde el formulario de entrada** (nueva entrada en hoja y fija, editar, detalle y completar pendientes):
  chip «+ Nueva etiqueta» detrás de los chips que abre un campo que busca entre mis etiquetas y ofrece
  «Crear «…»»; la etiqueta se crea con `POST /api/tags` al momento, queda marcada al final de los chips y se queda
  creada aunque se cancele la entrada. Mesas H48-Crear-movil, H48-CrearExistente-movil y H48-Creada-movil.
- **Pantalla «Etiquetas»** (`/etiquetas`, sustituye al «Todavía no está disponible»): lista de mis etiquetas con su nº
  de entradas, las más usadas primero, botón «Nueva», y estados vacío, cargando y error. Mesas H48-Etiquetas-movil,
  H48-EtiquetasVacia-movil, H48-EtiquetasCargando-movil, H48-EtiquetasError-movil, H48-Etiquetas-escritorio y
  H48-EtiquetasVacia-escritorio.
- **Hoja (móvil) / diálogo (escritorio) de etiqueta**: renombrar con `PATCH /api/tags/{tagId}`, crear y recuperar con
  `POST /api/tags`, errores de nombre en uso o de una eliminada mientras se escribe. Mesas H48-Editar-movil,
  H48-Nueva-movil, H48-NombreEnUso-movil, H48-NombreEliminado-movil, H48-Recuperar-movil,
  H48-EditarEtiqueta-escritorio y H48-NombreEnUso-escritorio.
- **Eliminar** con confirmación y nº de entradas, `DELETE /api/tags/{tagId}`, aviso «Etiqueta «X» eliminada» y error
  con «Reintentar». Mesas H48-Eliminar-movil, H48-EliminarVacia-movil, H48-Eliminada-movil, H48-ErrorEliminar-movil y
  H48-EliminarEtiqueta-escritorio.
- **Etiquetas eliminadas en las entradas**: se siguen viendo igual en tarjetas, tabla y detalle; al editar una entrada
  que tiene una, aparece marcada y se puede quitar, pero no se ofrece para volver a ponerla; no aparece en filtros (y
  un filtro activo por ella desaparece) ni en «Etiquetas más repetidas».
- Contrato sincronizado (`npm run api:sync`) y handlers de MSW para los endpoints nuevos.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tags`: crear etiquetas desde el selector, pantalla «Etiquetas», renombrar, crear, recuperar y eliminar; selector
  vacío con solo «+ Nueva etiqueta»; etiquetas eliminadas que tiene una entrada al editarla.
- `entries`: tras renombrar o eliminar una etiqueta, las entradas, filtros y resúmenes muestran el cambio sin
  recargar.

## Impact

- `src/shared/api/openapi.yml` y `schema.d.ts` (sincronizados desde la rama de #50).
- `src/features/tags`: `api/tagsApi.ts`, hooks nuevos, `TagPicker`, componentes y página nuevos, `testing/tagsHandlers.ts`
  e `index.ts`.
- `src/features/entries`: formularios que usan `TagPicker` (pasan las etiquetas de la entrada).
- `src/app`: ruta `/etiquetas` y su `RouteHandle`; `src/shared/api/dependentQueries.ts`.
- Depende de que el contrato de #50 esté en su rama; mientras tanto se trabaja contra MSW.

## Fuera de alcance

- Fusionar etiquetas, ver o restaurar la lista de eliminadas (solo se recuperan creándolas de nuevo), ordenarlas a
  mano, anidarlas y colores por etiqueta.
- «Deshacer» al eliminar una etiqueta (decisión del diseño).
- Métricas: la sección sigue sin existir; cuando exista, ya recibirá del backend solo etiquetas no eliminadas.
