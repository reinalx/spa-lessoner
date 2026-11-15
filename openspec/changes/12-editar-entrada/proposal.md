## Why

La historia [reinalx/mic-lessoner#35](https://github.com/reinalx/mic-lessoner/issues/35) pide completar o corregir una
entrada después de registrarla: añadir con calma la explicación o arreglar lo que se apuntó deprisa en clase. Esta
subtarea, [reinalx/spa-lessoner#12](https://github.com/reinalx/spa-lessoner/issues/12), lo implementa en la SPA sobre
el contrato de la `[BE]` [reinalx/mic-lessoner#37](https://github.com/reinalx/mic-lessoner/issues/37) (change
`37-editar-entrada`), reutilizando el formulario «Nueva entrada» de reinalx/spa-lessoner#9 (change
`9-registro-rapido`). La lógica de edición tiene que servir también al flujo «Completar pendientes» de
[#19](https://github.com/reinalx/mic-lessoner/issues/19), que completa las entradas una tras otra con este formulario.

Criterio matizado en la historia (decisión de la épica [#12](https://github.com/reinalx/mic-lessoner/issues/12)): se
modifican las frases, la explicación y las etiquetas; la fecha es la de cuando se apuntó y no se edita.

- Diseño: el de la historia, [reinalx/mic-lessoner#36](https://github.com/reinalx/mic-lessoner/issues/36), aún no está
  hecho. Esta propuesta se apoya en el sistema visual base de [reinalx/mic-lessoner#7](https://github.com/reinalx/mic-lessoner/issues/7)
  ([Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD)) y en los diseños aprobados de la
  épica #12: la hoja «Editar entrada» con «Guardar cambios» de [#76](https://github.com/reinalx/mic-lessoner/issues/76)
  (`H75-Editar-movil`, `H75-EditarEnClase-movil`) y «Completar pendientes» de
  [#20](https://github.com/reinalx/mic-lessoner/issues/20) (`H19-Completar-movil`). Lo que #36 tiene que decidir
  queda en las preguntas abiertas de design.md, sin bloquear el resto.

## What Changes

- Formulario de entrada en modo edición, en la hoja «Editar entrada» (diálogo centrado desde 900 px), con los valores
  de la entrada: «Lo que dije», «Cómo se dice» y la explicación, con el mismo teclado que al crearla. Sin campo de
  fecha.
- Si la entrada está pendiente, el formulario indica qué le falta («Pendiente: falta la explicación»).
- «Guardar cambios» envía `PATCH /api/entries/{id}` solo con lo que ha cambiado y cierra la hoja con «Cambios
  guardados.», o «Entrada completada.» si deja de estar pendiente. Sin cambios, se cierra sin enviar nada.
- «Cancelar», «Cerrar», Escape o un toque fuera cierran sin guardar: la entrada queda como estaba.
- Errores de campos, sin conexión o del servidor sin perder lo editado, con «Reintentar», y entrada que ya no existe.
- Accesos: «Editar entrada» en cada entrada de la lista de la clase en curso de reinalx/spa-lessoner#6
  ([#16](https://github.com/reinalx/mic-lessoner/issues/16)) y «Completar» en las pendientes.
- El formulario de #9 se separa en campos reutilizables (`EntryFields`) y la lógica de edición en `useEntryEditor`, que
  usará «Completar pendientes» de #19.
- Contrato sincronizado (`npm run api:sync` contra la rama de la `[BE]`) y handlers de MSW de la edición.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries`: edición y compleción de una entrada desde la SPA. La capacidad la crea `9-registro-rapido`, todavía sin
  archivar; este change solo añade requisitos y no cambia los del registro.

## Impact

- `src/features/entries/`: `api/entriesApi.ts`, `model/` (edición y fallos), hooks `useEditEntry` y `useEntryEditor`,
  componentes `EntryFields` (extraído de `EntryForm`), `EditEntryForm`, `EditEntrySheet` y `EditEntryButton`,
  `testing/entriesHandlers.ts` e `index.ts`.
- La lista de entradas de la clase en curso de reinalx/spa-lessoner#6, donde se pone el acceso.
- `src/shared/api/dependentQueries.ts` de reinalx/spa-lessoner#11 (change `11-anadir-y-refrescar`): tras guardar, la
  edición llama a `invalidateDependentQueries(queryClient, 'entries')` para refrescar las listas, como el registro.
- `src/shared/api/openapi.yml` y `schema.d.ts`.
- **Dependencias entre PRs**: necesita el formulario y `entries` de reinalx/spa-lessoner#9, la lista de
  reinalx/spa-lessoner#6 y `dependentQueries.ts` de reinalx/spa-lessoner#11, aún sin implementar. Va apilada sobre la rama de #6 (que va sobre `feat/9-registro-rapido`).
  El contrato sale de la rama `feat/37-editar-entrada` de `mic-lessoner`; mientras no esté el backend, se trabaja
  contra los handlers de MSW.

## Fuera de alcance

- Etiquetas en el formulario y «sin etiquetas» como motivo de pendiente:
  [#45](https://github.com/reinalx/mic-lessoner/issues/45) ([reinalx/spa-lessoner#15](https://github.com/reinalx/spa-lessoner/issues/15)).
- Campo «Clase» y cambiar una entrada de clase (solo sin clase en curso):
  [#75](https://github.com/reinalx/mic-lessoner/issues/75) ([reinalx/spa-lessoner#24](https://github.com/reinalx/spa-lessoner/issues/24)).
- Editar la fecha: no se edita nunca. Tipo de entrada: [#29](https://github.com/reinalx/mic-lessoner/issues/29).
- El flujo «Completar pendientes» desde el resumen de una clase:
  [#19](https://github.com/reinalx/mic-lessoner/issues/19) ([reinalx/spa-lessoner#7](https://github.com/reinalx/spa-lessoner/issues/7)),
  que reutilizará `useEntryEditor` y los campos de este change.
- Accesos a editar desde el detalle y la tabla: esas pantallas aún no existen. Los pondrán
  [reinalx/spa-lessoner#20](https://github.com/reinalx/spa-lessoner/issues/20) (detalle) y
  [reinalx/spa-lessoner#17](https://github.com/reinalx/spa-lessoner/issues/17) (tabla) con `EditEntryButton`.
- Guardar en el dispositivo lo editado sin guardar para recuperarlo tras recargar o tras caducar la sesión.
