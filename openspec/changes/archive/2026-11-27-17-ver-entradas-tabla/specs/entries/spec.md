## ADDED Requirements

### Requirement: Pestaña «Registros» con todas las entradas
La pestaña «Registros» (`/`, primera de la barra inferior en móvil y del menú lateral en escritorio) SHALL mostrar las
entradas del propietario de cualquier clase o de ninguna, en el orden en que las da el servidor: de la más reciente a
la más antigua. La pantalla MUST NOT ofrecer ninguna forma de cambiar el orden. El título de la pantalla SHALL ser
«Registros» y el botón flotante «Añadir» SHALL seguir visible en todos sus estados.

#### Scenario: Entradas de la más reciente a la más antigua
- **WHEN** el servidor devuelve entradas de hoy a las 18:43, 18:41 y 18:20, de ayer a las 19:05 y del viernes 3 de
  octubre
- **THEN** la pestaña «Registros» las muestra en ese orden

#### Scenario: Entradas de cualquier clase
- **WHEN** hay entradas de una clase pasada, de la clase en curso y sin clase
- **THEN** todas aparecen en «Registros»

### Requirement: Registros en el móvil
Por debajo de 900 px de ancho, la SPA SHALL mostrar las entradas como tarjetas agrupadas por día (en la zona horaria del
dispositivo), cada grupo con una cabecera en mayúsculas: «Hoy», «Ayer» o el día con el formato «Vie 3 oct». Cada
tarjeta SHALL mostrar, en este orden:
- arriba a la izquierda, el distintivo «Error» (naranja) o «Mejora» (azul); arriba a la derecha, el distintivo
  amarillo «Pendiente» si la entrada está pendiente, la hora (`HH:MM`) y el botón «Opciones de la entrada» (⋮);
- lo que se dijo, tachado en naranja si es un error o en gris sin tachar si es una mejora;
- la forma correcta, con el fragmento que cambia resaltado en amarillo;
- la explicación en gris, cortada con «…» a partir de la segunda línea, solo si la tiene;
- las etiquetas como chips de su color, solo si tiene alguna.

Las tarjetas MUST NOT provocar desplazamiento horizontal a 390 px. En el encabezado SHALL verse el botón «Buscar» (lupa)
junto a «Más opciones». Mientras las entradas no tengan tipo, toda entrada SHALL mostrarse como «Error».

#### Scenario: Agrupación por días
- **WHEN** hay tres entradas de hoy, una de ayer y una del viernes 3 de octubre
- **THEN** se ven los grupos «HOY» con tres tarjetas, «AYER» con una y «VIE 3 OCT» con una, en ese orden

#### Scenario: Entrada pendiente sin explicación ni etiquetas
- **WHEN** la entrada «Everybody were happy.» → «Everybody was happy.» de las 18:43 no tiene explicación ni etiquetas
- **THEN** su tarjeta muestra «Error», «Pendiente» y «18:43», «Everybody were happy.» tachada, «was» resaltada, y
  ninguna línea de explicación ni de etiquetas

#### Scenario: Explicación larga
- **WHEN** la explicación ocupa más de dos líneas del ancho de la tarjeta
- **THEN** se ven dos líneas terminadas en «…»

#### Scenario: Sin desplazamiento horizontal
- **WHEN** se muestran a 390 px de ancho entradas con frases y explicaciones largas y varias etiquetas
- **THEN** la página no se desplaza en horizontal y las etiquetas pasan a otra línea

### Requirement: Registros en escritorio
Desde 900 px de ancho, la SPA SHALL mostrar las entradas en una tabla con las columnas «Fecha», «Tipo», «Lo que dije»,
«Cómo se dice», «Etiquetas» y una última columna de acciones sin título visible con el botón «Opciones de la entrada»
(⋮). La celda «Fecha» SHALL mostrar «Hoy HH:MM», «Ayer HH:MM» o el día con el formato «Vie 3 oct» y, debajo, el
distintivo «Pendiente» si la entrada está pendiente. «Lo que dije» SHALL ir tachado en naranja si es un error o en gris
si es una mejora; «Cómo se dice» SHALL llevar el cambio resaltado en amarillo y, debajo, la explicación en gris si la
tiene; «Etiquetas», los chips. Si la tabla no cabe, SHALL desplazarse en horizontal dentro de su caja sin desplazar la
página.

#### Scenario: Fila de una entrada pendiente de hoy
- **WHEN** se muestra en escritorio la entrada «Everybody were happy.» → «Everybody was happy.», de hoy a las 18:43,
  sin explicación ni etiquetas
- **THEN** su fila tiene «Hoy 18:43» con «Pendiente» debajo, «Error», «Everybody were happy.» tachada y «Everybody
  was happy.» con «was» resaltada

#### Scenario: Fechas de días anteriores
- **WHEN** hay una entrada de ayer a las 19:05 y otra del viernes 3 de octubre
- **THEN** sus celdas «Fecha» muestran «Ayer 19:05» y «Vie 3 oct»

### Requirement: Textos largos cortados con tooltip en escritorio
En la tabla de escritorio, «Lo que dije», «Cómo se dice» y la explicación SHALL cortarse con «…» a partir de la tercera
línea. Si un texto está cortado, al mantener el ratón encima o al enfocarlo con el teclado SHALL aparecer debajo un
tooltip oscuro de 340 px de ancho con el texto completo, que desaparece al quitar el ratón, al perder el foco o al
pulsar Escape. El tooltip SHALL entrar con un fundido y un desplazamiento de 4 px de 180 ms tras 150 ms; si el sistema
pide reducir el movimiento, SHALL aparecer sin animación. Si el texto cabe entero, MUST NOT haber tooltip ni foco
adicional. El texto completo SHALL seguir disponible para los lectores de pantalla aunque se vea cortado.

#### Scenario: Explicación cortada
- **WHEN** la explicación de una fila ocupa más de tres líneas y se mantiene el ratón encima
- **THEN** se ven tres líneas terminadas en «…» y aparece el tooltip con la explicación completa

#### Scenario: Teclado
- **WHEN** se llega con el tabulador a un texto cortado
- **THEN** aparece su tooltip, y al pulsar Escape o salir con el tabulador desaparece

#### Scenario: Texto que cabe
- **WHEN** la explicación de una fila cabe en una línea y se pasa el ratón por encima
- **THEN** no aparece ningún tooltip

#### Scenario: Movimiento reducido
- **WHEN** el sistema pide reducir el movimiento y aparece un tooltip
- **THEN** se muestra sin fundido ni desplazamiento

### Requirement: Menú de opciones de cada entrada
Cada tarjeta y cada fila SHALL tener el botón «Opciones de la entrada» (⋮), que abre un menú accesible (como «Más
opciones») con «Editar entrada»; al elegirlo SHALL abrirse la edición de la entrada (la de #12). Abrir el menú MUST NOT
abrir el detalle de la entrada. En escritorio, la fila con el menú abierto SHALL resaltarse con un fondo gris claro.

#### Scenario: Editar desde el menú
- **WHEN** se pulsa ⋮ en una entrada y se elige «Editar entrada»
- **THEN** se abre la edición de esa entrada y la URL no cambia

#### Scenario: Lo editado se ve en el listado
- **WHEN** se guarda una explicación nueva desde «Editar entrada»
- **THEN** la tarjeta o fila muestra la explicación y deja de mostrar «Pendiente» si ya tiene etiquetas

### Requirement: Abrir el detalle de una entrada
Tocar una tarjeta o hacer clic en una fila, fuera del botón ⋮ y de su menú, SHALL navegar a `/entradas/<id>` de esa
entrada sin desmontar el listado: las entradas cargadas y la posición del desplazamiento se conservan, y «Registros»
sigue marcada en la navegación. Cada tarjeta y cada fila SHALL tener un enlace accesible «Ver el detalle: <forma
correcta>»: en la tarjeta, su cuerpo; en la fila, la celda «Cómo se dice». Volver atrás SHALL dejar la URL en `/`.

#### Scenario: Tocar una tarjeta
- **WHEN** se toca el cuerpo de la tarjeta de «Everybody was happy.»
- **THEN** la URL pasa a `/entradas/<id>` y el listado sigue visible con las mismas entradas

#### Scenario: Clic en cualquier parte de la fila
- **WHEN** se hace clic en la celda «Fecha» de una fila
- **THEN** la URL pasa a `/entradas/<id>` de esa entrada

#### Scenario: El menú no abre el detalle
- **WHEN** se pulsa ⋮ en una tarjeta o fila
- **THEN** se abre el menú y la URL sigue en `/`

### Requirement: Carga progresiva de las entradas
La SPA SHALL pedir las entradas de 20 en 20 y la tanda siguiente al acercarse al final de la lista, mientras queden
páginas. Mientras llega una tanda SHALL verse al final una tarjeta esqueleto (móvil) o una fila esqueleto (escritorio)
con la forma de las reales y el texto «Cargando más entradas…». Una entrada repetida entre tandas SHALL mostrarse una
sola vez.

#### Scenario: Siguiente tanda
- **WHEN** hay 45 entradas y se llega al final de las 20 primeras
- **THEN** se ve «Cargando más entradas…» con un esqueleto y después aparecen las 20 siguientes

#### Scenario: Última tanda
- **WHEN** ya se han cargado las 45 entradas y se llega al final
- **THEN** no se pide ninguna tanda más ni se ve «Cargando más entradas…»

### Requirement: Estados de «Registros»
La pantalla SHALL resolver estos estados:
- **Cargando** (sin datos aún): en móvil, la cabecera de un día y tres tarjetas esqueleto; en escritorio, la tabla con
  sus cabeceras y cinco filas esqueleto; en ambos, el aviso «Cargando tus entradas…» solo para lectores de pantalla.
- **Vacío** (el propietario no tiene entradas): una tarjeta con el icono del lápiz sobre círculo amarillo, «Aún no hay
  entradas», «Equivocarse es parte de aprender. Apunta la primera en tu próxima clase.» y el botón «Añadir entrada»,
  que abre el mismo formulario de nueva entrada que el botón flotante.
- **Error** al cargar la primera tanda: el aviso «No se han podido cargar tus entradas.» con el botón «Reintentar», que
  vuelve a pedirla.
- **Error en la tanda siguiente**: lo ya cargado sigue visible y al final se ve «No se han podido cargar más
  entradas.» con «Reintentar», que vuelve a pedir esa tanda.

#### Scenario: Primera carga
- **WHEN** se abre «Registros» en móvil y las entradas aún no han llegado
- **THEN** se ven tres tarjetas esqueleto y ninguna entrada

#### Scenario: Sin entradas
- **WHEN** el servidor responde con `totalElements` `0`
- **THEN** se ve «Aún no hay entradas» con «Añadir entrada» y el botón flotante «Añadir» sigue visible

#### Scenario: Añadir desde el vacío
- **WHEN** se pulsa «Añadir entrada» en el vacío y se guarda una entrada
- **THEN** el vacío desaparece y se ve la entrada nueva en el grupo «Hoy»

#### Scenario: Error y reintento
- **WHEN** la primera petición falla y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** desaparece el aviso y se ven las entradas

#### Scenario: Fallo en la tanda siguiente
- **WHEN** falla la segunda tanda
- **THEN** las 20 primeras entradas siguen visibles y al final se ve «No se han podido cargar más entradas.» con
  «Reintentar»

### Requirement: Listado al día con los cambios
El listado SHALL volver a pedirse al registrar o editar una entrada desde cualquier parte de la app, conservando las
tandas ya cargadas.

#### Scenario: Entrada nueva
- **WHEN** se registra una entrada con el botón flotante estando en «Registros»
- **THEN** aparece la primera del grupo «Hoy»
