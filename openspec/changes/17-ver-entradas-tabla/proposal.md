## Why

La historia [reinalx/mic-lessoner#52](https://github.com/reinalx/mic-lessoner/issues/52) pide ver todas las entradas
de la más reciente a la más antigua para repasarlas: tarjetas legibles en el móvil y tabla en escritorio, con fecha,
tipo, frase original, forma correcta, explicación resumida y etiquetas, las pendientes distinguidas, carga progresiva y
una invitación a registrar la primera si no hay ninguna. Hoy la pestaña «Registros» es la página provisional «Muy
pronto». Esta subtarea, [reinalx/spa-lessoner#17](https://github.com/reinalx/spa-lessoner/issues/17), la construye.

Sigue al pie de la letra el diseño aprobado en [reinalx/mic-lessoner#53](https://github.com/reinalx/mic-lessoner/issues/53):
[Lessoner · Sistema visual](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD), página
[**#52 Ver mis entradas**](https://claude.ai/artifact/CVzRGUQR8CjVmzo24NzwjD#page-h52) (mesas `H52-Registros-movil`,
`H52-Cargando-movil`, `H52-Vacia-movil`, `H52-Error-movil`, `H52-ErrorMas-movil`, `H52-Tabla-escritorio`,
`H52-Vacia-escritorio` y `H52-Tooltip-escritorio`), con las decisiones de `<!-- design: 53 -->` y la propuesta
funcional acordada (v2, `<!-- functional-brief: 52 -->`).

Consume exactamente el contrato de la `[BE]` [reinalx/mic-lessoner#54](https://github.com/reinalx/mic-lessoner/issues/54)
(change `54-ver-entradas-tabla`): `GET /api/entries?page=&size=`, que responde
`EntryPage { items: Entry[], page, size, totalElements, totalPages }` con el `Entry` que la SPA ya usa.

## What Changes

- **Pestaña «Registros»** (`/`, primera de la barra inferior y del menú lateral): todas las entradas, de la más
  reciente a la más antigua, sea cual sea su clase; el orden no se puede cambiar.
- **Móvil (< 900 px)**: tarjetas agrupadas por día con cabeceras «Hoy», «Ayer», «Vie 3 oct». Cada tarjeta: distintivo
  «Error» (naranja) o «Mejora» (azul); a la derecha, «Pendiente» (si lo está), la hora («18:43») y el botón ⋮; la frase
  original (tachada en rojo si es error, gris si es mejora); la forma correcta con el cambio resaltado en amarillo; la
  explicación en gris cortada a dos líneas; las etiquetas como chips. Sin explicación o sin etiquetas, esas líneas no
  se pintan. En el encabezado, la lupa «Buscar» queda colocada (su comportamiento es de #58).
- **Escritorio (≥ 900 px)**: tabla con Fecha («Hoy 18:43», «Ayer 19:05», «Vie 3 oct», y «Pendiente» debajo si
  aplica), Tipo, Lo que dije, Cómo se dice (con la explicación en gris debajo), Etiquetas y el botón ⋮ por fila. Lo que
  dije, cómo se dice y la explicación se cortan con «…» a la tercera línea; si un texto está cortado, al mantener el
  ratón encima o al enfocarlo con el teclado aparece un tooltip oscuro de 340 px con el texto completo, con fundido y
  desplazamiento de 4 px (180 ms tras 150 ms), sin animación si el sistema pide reducir movimiento.
- **Menú ⋮** de cada entrada con «Editar entrada», que abre la edición de #12. «Eliminar entrada» (con `Supr` en
  escritorio) y su aviso «Entrada eliminada · Deshacer» los añade #41 en el mismo menú.
- **Abrir el detalle**: tocar una tarjeta o hacer clic en una fila (fuera del ⋮) navega a `/entradas/<id>` sin
  desmontar el listado; el modal con el contenido del detalle es de #61.
- **Carga progresiva** de 20 en 20 al llegar al final: una tarjeta o fila esqueleto y «Cargando más entradas…».
- **Estados**: primera carga con esqueletos con la forma de las tarjetas (3) o de las filas (5); vacío «Aún no hay
  entradas» / «Equivocarse es parte de aprender. Apunta la primera en tu próxima clase.» con «Añadir entrada»
  (el botón flotante «Añadir» sigue visible); error «No se han podido cargar tus entradas.» con «Reintentar»; fallo en
  la tanda siguiente con lo cargado visible y «No se han podido cargar más entradas.» · «Reintentar» al final.
- **Refresco**: el listado cuelga de `['entries']`, así que se vuelve a pedir al registrar o editar una entrada.
- **Preparado para filtros (#55) y búsqueda (#58)**: el listado recibe unos criterios (hoy vacíos) que forman parte
  de la clave de la consulta y de los parámetros de la petición.
- Contrato sincronizado (`npm run api:sync`) con `GET /api/entries` y sus handlers de MSW.

## Capabilities

### New Capabilities
<!-- Ninguna. -->

### Modified Capabilities
- `entries` (de `9-registro-rapido`, `11-anadir-y-refrescar`, `12-editar-entrada`, `15-catalogo-etiquetas`,
  `6-entradas-clase-activa` y `24-asignar-clase-entrada`): la pestaña «Registros» con el listado de todas las entradas.
  La capacidad llega con changes aún sin archivar; este change solo añade requisitos (`ADDED`) y no cambia la «Tarjeta
  de entrada» ni la «Tabla de entradas» de la clase en curso.

## Impact

- **Código**: `src/features/entries/` (API, modelo de días y fechas, hook de páginas, tarjeta, tabla, menú de opciones,
  estados y página «Registros»), `src/shared/ui` (`ClampedText` con tooltip y el aviso de error en bloque),
  `src/app/router.tsx` (la ruta de «Registros» deja `PlaceholderPage` y gana el hijo `entradas/:id`),
  `src/app/layout` (acción del encabezado móvil y «Registros» activo en `/entradas/<id>`) y `src/shared/api`
  (`openapi.yml` y `schema.d.ts`).
- **API**: `GET /api/entries` tal como lo define reinalx/mic-lessoner#54. La edición sigue con
  `PATCH /api/entries/{id}` (#12), sin cambios.
- **Dependencias**: sale de `main` (ya tiene #9, #11, #12, #15 y #24). Para sincronizar el contrato necesita la rama de
  reinalx/mic-lessoner#54 con su primer commit; mientras, se desarrolla contra MSW.
- **Backlog**: #38 ([reinalx/spa-lessoner#13](https://github.com/reinalx/spa-lessoner/issues/13)) pone la banda «N
  entradas pendientes · Completar», el contador de la pestaña y el chip «N pendientes» del menú lateral en los huecos
  que deja este change; #41 ([reinalx/spa-lessoner#14](https://github.com/reinalx/spa-lessoner/issues/14)) añade
  «Eliminar entrada» al menú ⋮; #61 ([reinalx/spa-lessoner#20](https://github.com/reinalx/spa-lessoner/issues/20))
  pinta el modal en `/entradas/<id>`; #55 y #58 rellenan los criterios del listado; #29
  ([reinalx/spa-lessoner#10](https://github.com/reinalx/spa-lessoner/issues/10)) da el tipo «Mejora» y la elección
  entre error y mejora al añadir.

## Fuera de alcance

- Contenido del detalle en el modal: #61 (reinalx/spa-lessoner#20).
- Eliminar desde el menú ⋮ o con `Supr`, y deshacer: #41 (reinalx/spa-lessoner#14).
- Banda de pendientes, contador en la navegación y chip «N pendientes» en escritorio: #38 (reinalx/spa-lessoner#13).
- Filtros: #55 (reinalx/spa-lessoner#18). Búsqueda y comportamiento de la lupa: #58 (reinalx/spa-lessoner#19).
- Elegir entre error y mejora al añadir y el tipo «Mejora»: #29 (reinalx/spa-lessoner#10). Hasta entonces «Añadir
  entrada» abre la hoja de siempre y toda entrada se pinta como «Error» (`entryKind`).
- Cambiar el orden del listado.
