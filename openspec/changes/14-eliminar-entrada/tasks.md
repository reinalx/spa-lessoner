## 1. Contrato y mocks

- [x] 1.1 Sincronizar el contrato con `npm run api:sync` contra la rama de reinalx/mic-lessoner#43 y commitear
  `openapi.yml` y `schema.d.ts`. Verificar con `npm run typecheck` que existen `paths['/entries/{id}']['delete']` y
  `paths['/entries/{id}/restore']['post']` como en la tabla de design.md (Context). Hasta que exista la rama, trabajar
  con MSW.
- [x] 1.2 `deleteEntry` y `restoreEntry` en `entriesApi.ts` y handlers `remove`, `removeGone`, `removeUnavailable`,
  `restore` y `restoreUnavailable` (design.md §1). Verificar que `npm test` sigue en verde.

## 2. Aviso del sistema base

- [x] 2.1 `key` en `ToastOptions`, `role="alert"` y estilo del tono `error`, y nueva posición de la región (design.md
  §3; mesas `H41-Eliminada-movil`, `H41-ErrorEliminar-movil` y `H41-Eliminada-escritorio`). Verificar con Testing
  Library: un aviso con la misma `key` sustituye al visible y reinicia su tiempo (con temporizadores falsos); un aviso
  de error se anuncia como alerta; los avisos sin `key` se siguen apilando.

## 3. Acción de eliminar

- [x] 3.1 `model/entryRemoval.ts` (`withoutEntry`). Verificar con tests unitarios: quita la entrada de su página, resta
  uno a `totalElements` y no toca las demás páginas.
- [x] 3.2 `useDeleteEntry` (design.md §2), exportado en `index.ts`. Verificar con tests de hooks + MSW: la entrada
  sigue en la caché hasta el `204` y después desaparece; se invalida lo que depende de `entries`; aviso «Entrada
  eliminada» con «Deshacer» de 6 s; «Deshacer» llama a `restore` e invalida; eliminar otra sustituye el aviso; error →
  «No se ha podido eliminar. La entrada sigue ahí.» con «Reintentar» y la entrada sigue en la caché; `404` → «Esta
  entrada ya no existe.»; error al deshacer → aviso de error con «Reintentar» que vuelve a pedir `restore`; en
  `/entradas/<id>` de la entrada navega a `/`.

## 4. Puntos de eliminación

- [x] 4.1 Icono `trash`, `tone` y `trailing` en `MenuItem`, y `DeleteEntryMenuItem` en `EntryOptions` (design.md §4;
  mesas `H41-Menu-movil`, `H52-Registros-movil`, `H41-Tabla-escritorio` y `H52-Tabla-escritorio`). Verificar con
  Testing Library los escenarios de «Eliminar desde el menú de una entrada», en móvil y con `setViewport('desktop')`.
- [x] 4.2 `Supr` en `EntryLogTable` con `model/deleteShortcut.ts` (design.md §4). Verificar con Testing Library + MSW
  los escenarios de «Eliminar con la tecla Supr en escritorio»: foco en el enlace, en ⋮ y en el menú abierto; nada con
  el foco en un campo, con una hoja abierta o fuera de la tabla; y «Detalle abierto en escritorio».
- [x] 4.3 «Eliminar entrada» al pie de `EditEntrySheet` (design.md §4; mesa `H41-Editar-movil`). Verificar con Testing
  Library + MSW los escenarios de «Eliminar desde la hoja "Editar entrada"» (también con `setViewport('desktop')` y en
  modo «Completar») y «Contadores de la clase» (desde el lápiz de la clase en curso), y que el botón no responde
  mientras se guarda.

## 5. Revisión y cierre

- [ ] 5.1 Comprobar en `npm run dev`, con MSW o con el backend de reinalx/mic-lessoner#43, a 390 px y a 1280 px, frente
  a cada mesa: `H41-Registros-movil` (`lista`, `menu`, `eliminada`, `error`), `H41-Menu-movil`, `H41-Eliminada-movil`,
  `H41-ErrorEliminar-movil`, `H41-Editar-movil`, `H41-Tabla-escritorio` (`menu`, `eliminada`) y
  `H41-Eliminada-escritorio`: textos literales, rojo de «Eliminar entrada», «Supr», aviso encima de «Añadir» en móvil y
  abajo a la derecha en escritorio, 6 s, y que «Deshacer» devuelve la entrada a su sitio. Revisar también que los
  avisos existentes («Cambios guardados.», «Movida a…», «Clase empezada…») se ven bien en la nueva posición.
- [x] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde y checklist de la definición de
  hecho de reinalx/spa-lessoner#14 actualizado.
