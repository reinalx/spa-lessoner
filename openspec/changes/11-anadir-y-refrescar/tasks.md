## 1. Refresco por dependencias

- [ ] 1.1 `src/shared/api/dependentQueries.ts` (design.md §1): `Resource`, el `queryMeta` tipado con `Register` de
  TanStack Query, `dependsOn` e `invalidateDependentQueries`, sin esperar la invalidación. Verificar con
  `dependentQueries.test.ts`, que siembra un `QueryClient`:
  - quedan invalidadas `['entries', …]` y las que declaran `dependsOn: ['entries']`;
  - no quedan invalidadas `['tags']` ni `sessionQueryKey`;
  - `npm run typecheck` falla con `meta: { dependsOn: ['otra'] }` (probado en local y revertido).
- [ ] 1.2 `useEntryCapture` (de #9) llama a `invalidateDependentQueries(queryClient, 'entries')` en lugar de invalidar
  solo `entriesQueryKeys.all`, en el mismo punto (tras vaciar el formulario y antes de `onSaved`). Verificar que los
  tests de #9 siguen en verde.
- [ ] 1.3 Regla en `src/features/README.md` (design.md §1): claves de `entries`, `meta.dependsOn` en otras features,
  invalidación tras cualquier mutación de entradas, y esqueleto solo sin datos. Verificar en la revisión de la PR.

## 2. Acceso en todas las pantallas sin perder la pantalla

- [ ] 2.1 `router.test.tsx`: recorrer `routes` y comprobar que toda ruta salvo `acceso` cuelga de `RequireAuth` →
  `AppLayout`. Verificar que el test falla si se añade en local una ruta privada fuera del layout (y revertirlo).
- [ ] 2.2 `AppLayout.test.tsx`: `/acceso` no muestra «Nueva entrada». Verificar con el test.

## 3. Atajo N

- [ ] 3.1 `model/newEntryShortcut.ts` con `isNewEntryShortcut` (design.md §3). Verificar con tests unitarios en tabla:
  - abre con `n` y con `N`;
  - no abre con Ctrl, Meta o Alt, ni con `repeat`, `isComposing` o `defaultPrevented`;
  - no abre con el foco en un `input`, `textarea`, `select` o contenido editable, ni dentro de un `[role="menu"]`;
  - no abre con un `dialog[open]` en el documento.
- [ ] 3.2 `hooks/useNewEntryShortcut` y su uso en `AddEntryButton`, con `aria-keyshortcuts="N"` y el `<kbd>` visible desde
  900 px. Verificar con Testing Library, un test por escenario de «Atajo de teclado para una entrada nueva»:
  - N en `/metricas` abre la hoja con «Lo que dije» vacío y con el foco, y la ruta no cambia;
  - una n escrita en un campo de texto no abre nada;
  - con el menú «Más opciones» o la hoja abiertos, N no abre nada;
  - Ctrl+N, Cmd+N y Alt+N no abren nada;
  - el nombre accesible es «Nueva entrada» y lleva `aria-keyshortcuts`.

## 4. Pruebas de integración del refresco

- [ ] 4.1 `src/app/addEntryAnywhere.test.tsx` (design.md §4): `AppLayout` con `<AddEntryButton />`, páginas de prueba y
  la lista en memoria que alimenta `entriesHandlers.registered`. Verificar un test por escenario de «Refrescar lo que se
  ve al guardar una entrada» y de «Añadir sin perder la pantalla en la que estoy»:
  - la entrada que cumple el filtro aparece, y la que no lo cumple no;
  - la vista con `dependsOn` se vuelve a pedir, y la independiente no;
  - un `200` de reintento también refresca;
  - una vista que no se está viendo se vuelve a pedir al volver a ella;
  - «Guardada…» sale sin esperar a una consulta lenta, que sigue mostrando sus datos;
  - si el refresco falla, la vista conserva sus datos;
  - si el guardado falla (red o `500`), no se vuelve a pedir nada;
  - `/?tipo=error` se conserva tras abrir, guardar y cerrar.

## 5. Verificación y cierre

- [ ] 5.1 Revisión a 390 px y a 1280 px con `npm run dev` y los handlers (o el backend de #28):
  - el acceso está en Registros, Clases, Métricas y Etiquetas;
  - el botón flotante queda al alcance del pulgar y no tapa el final del contenido;
  - el desplazamiento se conserva al abrir, guardar y cerrar;
  - N abre el diálogo y se ve la tecla en el menú lateral;
  - sin desplazamiento horizontal.

  Anotar en la PR lo que haya hecho falta ajustar.
- [ ] 5.2 `npm run lint && npm run typecheck && npm test && npm run build` en verde, y checklist de la definición de hecho
  de reinalx/spa-lessoner#11 actualizado:
  - el código está en su feature, salvo lo transversal en `shared/api` y el test de composición en `src/app`;
  - carga: el refresco mantiene los datos, sin esqueleto;
  - error: un refresco que falla conserva lo que había;
  - vacío: no aplica, porque las vistas son de sus historias;
  - todo funciona con MSW.
