## MODIFIED Requirements

### Requirement: Abrir el detalle de una entrada
Al navegar a `/entradas/<id>` desde «Registros» (tocando una tarjeta o haciendo clic en una fila), la SPA SHALL mostrar
el detalle de esa entrada sin desmontar el listado:
- por debajo de 900 px, como una hoja inferior sobre «Registros», con velo oscuro, asa y su borde superior a 48 px del
  borde de la pantalla; la hoja SHALL cerrarse con ✕ («Cerrar») o deslizándola hacia abajo;
- desde 1200 px, en vista dividida: el detalle SHALL ocupar una columna de 420 px a la derecha del listado, sin velo, y
  la tabla SHALL estrecharse a tres columnas («Fecha», con el tipo y la marca de pendiente debajo; «Lo que dije»; y
  «Cómo se dice»), sin quedar tapada por el panel; la fila de la entrada abierta SHALL resaltarse con fondo amarillo
  claro; un clic en otra fila SHALL cambiar el panel a esa entrada;
- entre 900 y 1199 px, como un panel de 420 px pegado al borde derecho, encima de la tabla y con un velo que la
  atenúa; un clic en el velo SHALL cerrarlo.

En escritorio, el panel SHALL entrar desde la derecha con un fundido en unos 220 ms y salir en unos 160 ms. `Esc` y ✕
(«Cerrar (Esc)») SHALL cerrarlo.

El detalle se anuncia como diálogo «Detalle de la entrada» (modal en móvil y entre 900 y 1199 px; no modal en la vista
dividida). Cerrarlo SHALL dejar la URL en `/`, con las entradas cargadas y la posición del listado como estaban, y la
tabla con todas sus columnas. Volver atrás SHALL cerrarlo.

Cada tarjeta y cada fila SHALL tener un enlace accesible «Ver el detalle: <forma correcta>»: en la tarjeta, su
cuerpo; en la fila, la celda «Cómo se dice». Tocar ⋮ o su menú MUST NOT abrir el detalle.

#### Scenario: Tocar una tarjeta
- **WHEN** se toca el cuerpo de la tarjeta de «Everybody was happy.»
- **THEN** la URL pasa a `/entradas/<id>` y el listado sigue visible con las mismas entradas

#### Scenario: Clic en cualquier parte de la fila
- **WHEN** se hace clic en la celda «Fecha» de una fila
- **THEN** la URL pasa a `/entradas/<id>` de esa entrada

#### Scenario: El menú no abre el detalle
- **WHEN** se pulsa ⋮ en una tarjeta o fila
- **THEN** se abre el menú y la URL sigue en `/`

#### Scenario: Tocar una tarjeta en el móvil
- **WHEN** a 390 px se toca la tarjeta de «The guys are expected to come.»
- **THEN** se abre la hoja con su detalle sobre «Registros», con el velo y el asa

#### Scenario: Cambiar de entrada desde la tabla
- **WHEN** a 1280 px, con el panel abierto en vista dividida, se hace clic en otra fila
- **THEN** el panel muestra esa entrada y la fila resaltada pasa a ser la nueva

#### Scenario: Cerrar con Esc
- **WHEN** en escritorio, con el panel en lectura, se pulsa `Esc`
- **THEN** el panel se cierra, la URL vuelve a `/`, ninguna fila queda resaltada y la tabla recupera todas sus columnas

#### Scenario: Deslizar la hoja
- **WHEN** en el móvil se arrastra la hoja hacia abajo desde el asa o la cabecera y se suelta pasado el umbral
- **THEN** la hoja se cierra; si se suelta antes, vuelve a su sitio

#### Scenario: Vista dividida
- **WHEN** a 1280 px se abre el detalle de una entrada
- **THEN** la tabla muestra solo «Fecha», «Lo que dije» y «Cómo se dice», ninguna columna queda tapada y el panel
  ocupa la derecha

#### Scenario: Pantalla mediana
- **WHEN** a 1024 px se abre el detalle y después se hace clic en el velo
- **THEN** el panel aparece encima de la tabla atenuada y, con el clic en el velo, se cierra y la URL vuelve a `/`
