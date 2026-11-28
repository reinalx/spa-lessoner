## Context

- Este change va encima de `9-registro-rapido` ([propuesta](https://github.com/reinalx/spa-lessoner/issues/9#issuecomment-6164732701)),
  que deja en `src/features/entries/`:
  - `useEntryCapture`, que al guardar (`201` o `200`) vacía el formulario, muestra el aviso, invalida
    `entriesQueryKeys.all` (`['entries']`) y llama a `onSaved(entry)`;
  - `AddEntryButton`, un solo elemento que el layout coloca como botón flotante «Añadir» en móvil o como «Nueva entrada»
    en el menú lateral (el texto cambia con CSS y el nombre accesible es siempre «Nueva entrada»), y que abre
    `NewEntrySheet`, un `Sheet` de `shared/ui` (`<dialog>` con `showModal`);
  - `entriesHandlers` de MSW, con `registered` (que puede capturar la petición), `replayed`, `offline` y `serverError`.
- `router.tsx`: `/acceso` y, dentro de `RequireAuth`, `AppLayout` con Registros, Clases, Métricas y Etiquetas, aún con
  `PlaceholderPage`. #9 pasa `<AddEntryButton />` al hueco `primaryAction`. En móvil, `.main` ya deja abajo el alto de la
  navegación más 88 px, para que el botón flotante no tape el final.
- `createQueryClient` (`src/app`) solo trata el `401`. Los tests usan `createTestQueryClient` de `shared/test`, no ese.
  La única clave de consulta que existe hoy es `sessionQueryKey`.
- Ninguna de las vistas que hay que refrescar existe todavía: la tabla y los filtros (spa#17 y spa#18), la banda y la
  tarjeta «Clase en curso» (spa#5), la clase en curso (spa#6) y las métricas (spa#21, spa#22 y spa#23). Por eso este
  change pone el mecanismo y la regla, y los prueba con vistas de prueba.
- Sin cambios de API: con clase en curso, la entrada va a ella porque lo decide el backend (reinalx/mic-lessoner#18).

### Diseño

El diseño de [reinalx/mic-lessoner#33](https://github.com/reinalx/mic-lessoner/issues/33) aún no existe. Se toma del
[sistema visual base](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD) (#7) y de los diseños aprobados de la épica #12:

| Origen | Qué se toma |
|---|---|
| «Escritorio · Layout» | «Nueva entrada» arriba del menú lateral con la tecla `N` a la derecha; la tabla con su búsqueda, filtros y recuento («23 entradas»); «2 pendientes» junto a Registros; la tarjeta «Clase en curso · 4 errores · 1 mejora». Todo lo que sale de las entradas se refresca al guardar. |
| «Móvil · Inicio» | El botón flotante «Añadir» abajo a la derecha, sobre la navegación inferior, y la banda «Clase en curso» con sus contadores. |
| #17 (`<!-- design: 17 -->`) | Al guardar, la entrada aparece al instante arriba de la clase y los contadores suben. |
| #76 (`<!-- design: 76 -->`) | Con clase en curso, la entrada va siempre a ella. El campo «Clase» del formulario es de #75. |

## Goals / Non-Goals

**Goals:**
- Un solo mecanismo para refrescar lo que sale de las entradas, sin que `entries` conozca las claves de las demás
  features. Una vista nueva se apunta con una línea.
- Que el aviso «Guardada…» no espere a ningún refresco.

**Non-Goals:**
- Actualizaciones optimistas de la caché, resaltar la entrada nueva o una cola de envíos sin conexión.

## Decisions

### 1. Refresco por dependencias declaradas

`src/shared/api/dependentQueries.ts`:

```ts
export type Resource = 'entries'
// meta tipado en todas las consultas (Register de TanStack Query):
//   queryMeta: { dependsOn?: readonly Resource[] }
export function dependsOn(query: Query, resource: Resource): boolean
export function invalidateDependentQueries(queryClient: QueryClient, resource: Resource): void
```

- Una consulta depende de `'entries'` si su clave empieza por `'entries'` (las de la propia feature, que cuelgan de
  `entriesQueryKeys.all`) o si declara `meta: { dependsOn: ['entries'] }` (las de `class-sessions` y `metrics`).
- `invalidateDependentQueries` llama a `queryClient.invalidateQueries({ predicate })` sin esperarla (`void`). Con el
  `refetchType: 'active'` por defecto, lo que está en pantalla se vuelve a pedir ya y lo demás queda desactualizado
  hasta que se muestre. Invalidar no borra los datos, así que la vista sigue enseñándolos mientras llega la respuesta, y
  si falla los conserva.
- `useEntryCapture` cambia su `invalidateQueries({ queryKey: entriesQueryKeys.all })` por
  `invalidateDependentQueries(queryClient, 'entries')`, en el mismo punto de #9: tras vaciar el formulario y antes de
  `onSaved(entry)`. Cubre `201` y `200`; si falla, no se llama.
- `Resource` empieza solo con `'entries'`. Se amplía cuando otra acción cambie datos de otras features (por ejemplo,
  finalizar una clase y las métricas por clase).
- La regla queda en `src/features/README.md`:
  - las consultas de `entries` cuelgan de `entriesQueryKeys.all`;
  - las de otras features que muestren entradas o datos que salen de ellas (contadores, resúmenes, métricas) declaran
    `meta: { dependsOn: ['entries'] }`;
  - toda mutación que cree, cambie o elimine entradas llama a `invalidateDependentQueries(queryClient, 'entries')`;
  - una vista muestra el esqueleto solo mientras no tiene datos (`isPending`), no mientras refresca (`isFetching`).

Alternativas descartadas:
- **Que `entries` invalide las claves de las otras features** (`['class-sessions']`, `['metrics']`): las acopla y crea
  un ciclo, porque `class-sessions` importará `EntryForm` y `useEntryCapture` de `entries`.
- **Invalidarlo todo** (`invalidateQueries()` sin filtro): vuelve a pedir la sesión y los catálogos en cada entrada.
- **`MutationCache.onSuccess` global con `meta.changes`**, en `createQueryClient`: es declarativo, pero los tests de las
  features no usan ese cliente, y la `MutationCache` espera a su `onSuccess` antes de dar la mutación por terminada, lo
  que retrasaría «Guardada…» si alguien devuelve la promesa. Una llamada explícita se prueba y se lee mejor.
- **Insertar la entrada en la caché** (`setQueryData`): obligaría a copiar en la SPA los filtros, el orden y los
  contadores del servidor. La clase en curso de #16 ya la inserta al instante en su lista con `onSaved`, y el refresco
  la confirma.
- **`resetQueries` o `removeQueries`**: vaciarían la vista y volvería el esqueleto.

### 2. Acceso en todas las pantallas

- El acceso ya está en todas las rutas del layout (#9). Para que siga así, `router.test.tsx` recorre `routes` y
  comprueba que, salvo `acceso`, todas cuelgan de la rama `RequireAuth` → `AppLayout`. Es un test de la estructura y no
  renderiza cada ruta: las rutas futuras con parámetros y datos necesitarían sus handlers solo para ver el botón.
- `AppLayout.test.tsx` comprueba que `/acceso` no tiene el acceso. #9 ya comprueba las cuatro secciones.
- Sin cambiar la pantalla: el formulario es un `<dialog>` encima de la ruta actual, sin navegar. Un test parte de
  `/?tipo=error`, abre, guarda y cierra, y comprueba `router.state.location` (`pathname` y `search`). El desplazamiento
  se revisa a mano, porque jsdom no lo simula.
- El botón flotante no tapa el final, gracias al relleno inferior de `.main`. Se revisa a 390 px y solo se toca el CSS si
  hace falta.

### 3. Atajo N

- `model/newEntryShortcut.ts`: `isNewEntryShortcut(event)` decide, sin efectos, si la pulsación abre el formulario. Abre
  si `event.key` es `n` o `N` y no se cumple ninguna de estas condiciones:
  - Ctrl, Meta o Alt pulsadas;
  - `repeat`, `isComposing` o `defaultPrevented`;
  - foco en un `input`, `textarea`, `select` o contenido editable;
  - foco dentro de un `[role="menu"]`;
  - algún `dialog[open]` en el documento.
  Se usa `event.key` y no `event.code` para respetar la distribución del teclado.
- `hooks/useNewEntryShortcut(onOpen)` escucha `keydown` en `document`. Si `isNewEntryShortcut` lo aprueba, llama a
  `preventDefault()`, para que la n no acabe en «Lo que dije» al recibir el foco, y luego a `onOpen()`.
- `AddEntryButton` usa el hook para abrir su hoja. Como se monta una sola vez, en el layout, hay un solo oyente. El botón
  lleva `aria-keyshortcuts="N"` y un `<kbd aria-hidden="true">N</kbd>` que solo se ve desde 900 px, con el mismo cambio
  por CSS que el texto. El nombre accesible sigue siendo «Nueva entrada».
- Sin librería de atajos: no compensa una dependencia para una tecla.

### 4. Tests

- `dependentQueries.test.ts`: un `QueryClient` con consultas sembradas, y tras `invalidateDependentQueries` están
  invalidadas:
  - `['entries', 'list', { tipo: 'error' }]`, sí;
  - `['class-sessions', 'active']` y `['metrics', 'summary']` con `dependsOn: ['entries']`, sí;
  - `['tags']` y `sessionQueryKey`, no.
- `src/app/addEntryAnywhere.test.tsx`: `src/app` compone features, así que puede montar `AppLayout` con
  `<AddEntryButton />` y páginas de prueba. Los datos salen de una lista en memoria que alimenta el handler `registered`
  de #9 al capturar cada petición. Las páginas son:
  - una «tabla» con clave `['entries', 'probe', filtro]` que filtra esa lista;
  - una vista con `meta: { dependsOn: ['entries'] }` que cuenta sus peticiones;
  - una vista independiente (`['probe-other']`) que también las cuenta.

  Escenarios: cumple el filtro, no lo cumple, la vista dependiente vuelve a pedirse, la independiente no, `200` de un
  reintento, la vista no visible se pide al volver a ella, «Guardada…» sin esperar (la consulta de prueba responde con
  retraso y sigue mostrando sus datos), un refresco que falla conserva los datos, un guardado que falla no vuelve a pedir
  nada, y la ruta con `?tipo=error` se conserva.
- Atajo: tests unitarios de `isNewEntryShortcut` en tabla, y de componente para cada escenario de la spec (N abre con el
  campo vacío y sin cambiar de ruta, escribir una n en un campo, menú «Más opciones» o hoja abiertos, modificadores,
  `aria-keyshortcuts` y `<kbd>`).

## Risks / Trade-offs

- [Las vistas aún no existen] El criterio «al guardar desde la tabla, la nueva entrada aparece en ella si cumple los
  filtros activos» solo se puede probar de punta a punta cuando estén la tabla y los filtros (spa#17 y spa#18). →
  Aquí queda probado con vistas de prueba, y la regla queda escrita en la spec y en el README. spa#17 y spa#18 deben
  añadir ese escenario a sus tests.
- [Una vista que se olvide de declararlo] Se quedaría vieja tras guardar. → `meta` tipado, regla en el README y aviso
  en las propuestas de spa#5, spa#6, spa#7, spa#8 y spa#21 a spa#23. Por ejemplo, la propuesta de spa#5
  (`5-iniciar-sesion-clase`) usa `['class-sessions', 'active']` para la clase en curso, con `staleTime` de 30 s, y deja
  los contadores para #6. Cuando #6 los añada, esa consulta (o la de los contadores) debe declarar
  `dependsOn: ['entries']`. Invalidar ignora el `staleTime`, así que se refresca igual.
- [Coordinación con #16 y #35, que se especifican a la vez] Si la propuesta de spa#6 o la de spa#12 eligen otro
  mecanismo (claves explícitas, `MutationCache`), habrá dos formas de refrescar. → Hay que alinearlas antes de aprobar.
  La primera que se implemente crea `dependentQueries.ts`, y las demás lo usan.
- [Refrescos de más] Cada entrada invalida todo lo que depende de entradas. → Son pocas consultas y solo se vuelve a
  pedir lo visible. Es asumible en una app personal.
- [Atajo de una sola letra] La pauta WCAG 2.1.4 pide poder desactivar o cambiar un atajo de una sola tecla. Con voz
  (dictado), una «n» suelta podría abrir el formulario. → No actúa con el foco en un campo, que es donde se dicta. En una
  app personal se acepta; si molestara, se añadiría un ajuste para desactivarlo.
- [Sin diseño de #33] → Ver «Open Questions». Ninguna cambia el mecanismo de refresco.

## Migration Plan

Sin migración de datos. PR `feat/11-anadir-y-refrescar` apilada sobre `feat/9-registro-rapido`, o sobre `main` si #9
ya se ha mergeado.

## Open Questions

Para el diseño de #33. Ninguna cambia el refresco, el acceso ni sus tests:

1. **Resaltar la entrada nueva en la tabla**, como en la clase de #17. Recomendación: sí, con el mismo resalte amarillo
   que se desvanece. Lo haría la tabla (spa#17), leyendo la última entrada guardada de la caché de mutaciones, sin
   cambiar este change.
2. **Entrada que no cumple los filtros activos.** Opciones:
   - (a) nada más que «Guardada. Ya puedes apuntar la siguiente.» (recomendada: la hoja sigue abierta para la siguiente
     y un aviso más estorbaría);
   - (b) avisar «Guardada, pero no se ve con los filtros activos», con «Quitar filtros».

   (b) iría en un change posterior.
3. **Botón flotante al desplazar.** Opciones:
   - (a) fijo siempre, como en «Móvil · Inicio» (recomendada);
   - (b) que se encoja a solo el icono al bajar.
