# entries Specification

## Purpose
Registrar entradas desde la SPA de Lessoner en segundos, sobre todo desde el móvil durante la clase: lo que se dijo mal
y cómo se dice bien, con una explicación opcional, sin perder lo escrito si falla el guardado y sin duplicar la entrada
al reintentar.

## Requirements

### Requirement: Abrir el formulario sin salir de la pantalla
Cada pantalla privada SHALL ofrecer un acceso para registrar una entrada: el botón flotante «Añadir» en móvil y
«Nueva entrada» al principio del menú lateral en escritorio. Al usarlo, la SPA SHALL abrir el formulario «Nueva
entrada» en una hoja inferior en móvil, o en un diálogo centrado desde 900 px, sin cambiar de ruta, y SHALL llevar el
foco a «Lo que dije».

#### Scenario: Abrir en móvil
- **WHEN** en `/clases` a 390 px se pulsa «Añadir»
- **THEN** se abre la hoja «Nueva entrada» con el foco en «Lo que dije»
- **AND** la ruta sigue siendo `/clases`

#### Scenario: Abrir en escritorio
- **WHEN** en escritorio se pulsa «Nueva entrada» en el menú lateral
- **THEN** se abre el diálogo «Nueva entrada» con el foco en «Lo que dije»

#### Scenario: Cerrar
- **WHEN** con el formulario abierto se pulsa «Cerrar», la tecla Escape o fuera de la hoja
- **THEN** el formulario se cierra y se sigue en la misma pantalla

### Requirement: Campos de la entrada
El formulario SHALL tener «Lo que dije» y «Cómo se dice», obligatorias, y «Explicación», opcional. «Lo que dije» y
«Cómo se dice» SHALL ser los primeros campos del formulario, uno debajo del otro y a todo el ancho, con la tipografía
de las frases. SHALL crecer en alto con el texto, de una a cuatro líneas; a partir de la cuarta, SHALL desplazarse por
dentro, de modo que una frase larga se lea entera mientras se escribe. La explicación SHALL empezar plegada tras la
acción «Añadir explicación», que la despliega y lleva el foco a ella. Los campos de las frases SHALL indicar que el
texto está en inglés y MUST NOT corregir ni completar automáticamente lo escrito.

#### Scenario: Formulario recién abierto
- **WHEN** se abre el formulario
- **THEN** se ven «Lo que dije», «Cómo se dice», «Añadir explicación» y «Guardar», y no el campo de la explicación

#### Scenario: Desplegar la explicación
- **WHEN** se pulsa «Añadir explicación»
- **THEN** aparece el campo «Explicación (opcional)» con el foco

#### Scenario: Sin corrección automática
- **WHEN** se abre el formulario
- **THEN** «Lo que dije» y «Cómo se dice» tienen `lang="en"`, `autocorrect="off"`, `spellcheck="false"` y
  `autocomplete="off"`

#### Scenario: Frase larga
- **WHEN** en «Lo que dije» se escribe «Yesterday I have went to the supermarket with my sister because we needed buy
  some things for the dinner» a 390 px
- **THEN** el campo crece hasta mostrar la frase entera, sin cortar el principio

#### Scenario: Más de cuatro líneas
- **WHEN** la frase ocupa seis líneas del ancho del campo
- **THEN** el campo se queda en cuatro líneas y se desplaza por dentro

### Requirement: Guardar desde el teclado
Intro (o la tecla de acción del teclado del móvil) en «Lo que dije» SHALL llevar el foco a «Cómo se dice», e Intro en
«Cómo se dice» SHALL guardar la entrada, sin cerrar el teclado ni desplazarse. El botón «Guardar» SHALL hacer lo mismo.
Las frases MUST NOT tener saltos de línea: Intro nunca los escribe en ellas, y al pegar un texto con saltos de línea,
cada salto (con los espacios de alrededor) SHALL convertirse en un solo espacio.

#### Scenario: Pasar a la forma correcta
- **WHEN** se escribe en «Lo que dije» y se pulsa Intro
- **THEN** el foco pasa a «Cómo se dice» y no se envía nada

#### Scenario: Guardar con Intro
- **WHEN** con las dos frases escritas se pulsa Intro en «Cómo se dice»
- **THEN** se envía `POST /api/entries`

#### Scenario: Pegar con saltos de línea
- **WHEN** se pega en «Lo que dije» «She explained me⏎the problem»
- **THEN** el campo contiene «She explained me the problem», en una sola línea lógica

### Requirement: Campos obligatorios sin perder lo escrito
Si al guardar «Lo que dije» o «Cómo se dice» están vacías o solo tienen espacios, la SPA SHALL marcar cada campo que
falta con su mensaje, llevar el foco al primero y MUST NOT llamar a la API. Lo escrito en los demás campos SHALL
conservarse. El error de un campo SHALL desaparecer al escribir en él. Si el servidor responde `400` con
`VALIDATION_ERROR`, la SPA SHALL marcar igualmente los campos que indica `errors`.

#### Scenario: Falta la forma correcta
- **WHEN** con «Lo que dije» escrito y «Cómo se dice» vacío se pulsa «Guardar»
- **THEN** «Cómo se dice» se marca como inválido con «Escribe cómo se dice» y recibe el foco
- **AND** no se envía nada y «Lo que dije» conserva su texto

#### Scenario: Solo espacios
- **WHEN** «Lo que dije» solo tiene espacios y se pulsa «Guardar»
- **THEN** «Lo que dije» se marca como inválido con «Escribe lo que dijiste»

#### Scenario: El servidor rechaza un campo
- **WHEN** `POST /api/entries` responde `400` con `code` `VALIDATION_ERROR` y un error para `correctedText`
- **THEN** «Cómo se dice» se marca como inválido y lo escrito se conserva

### Requirement: Envío de la entrada
Al guardar, la SPA SHALL enviar `POST /api/entries` con `originalText` y `correctedText` sin los espacios de alrededor,
`explanation` solo si tiene texto, y la cabecera `Idempotency-Key` con un UUID. Mientras espera, el botón SHALL mostrar
«Guardando…» y MUST NOT admitir otro envío. La fecha no se envía: la pone el servidor.

#### Scenario: Envío
- **WHEN** se guarda «  I have 30 years » → «I am 30 years old» sin explicación
- **THEN** el cuerpo es `{ "originalText": "I have 30 years", "correctedText": "I am 30 years old" }` y la petición
  lleva `Idempotency-Key` con un UUID y `X-XSRF-TOKEN`

#### Scenario: Guardando
- **WHEN** `POST /api/entries` aún no ha respondido
- **THEN** el botón muestra «Guardando…» y ni el botón ni Intro envían otra vez

### Requirement: Listo para la siguiente entrada
Cuando `POST /api/entries` responde `201` o `200`, la SPA SHALL vaciar los campos, plegar la explicación, llevar el
foco a «Lo que dije» y mostrar «Guardada. Ya puedes apuntar la siguiente.», sin cerrar el formulario. La siguiente
entrada SHALL usar una clave de idempotencia nueva.

#### Scenario: Guardada
- **WHEN** `POST /api/entries` responde `201`
- **THEN** los campos quedan vacíos, el foco está en «Lo que dije» y se muestra «Guardada. Ya puedes apuntar la
  siguiente.»
- **AND** el formulario sigue abierto

#### Scenario: Siguiente entrada
- **WHEN** tras guardar una entrada se guarda otra
- **THEN** la segunda petición lleva una `Idempotency-Key` distinta de la primera

### Requirement: Fallo al guardar sin perder lo escrito
Si `POST /api/entries` falla por red, la SPA SHALL mostrar «Sin conexión. La entrada no se ha guardado, pero lo que has
escrito sigue aquí.»; si responde con un error del servidor u otro inesperado, «No se ha podido guardar. Inténtalo de
nuevo.». En los dos casos SHALL conservar lo escrito, cambiar el botón a «Reintentar» y guardar el borrador en el
dispositivo hasta que se guarde. Un `401` de sesión terminada SHALL llevar al acceso como en el resto de la app,
conservando también el borrador. El borrador SHALL ser del usuario que lo escribió: otro usuario que entre en el mismo
navegador MUST NOT verlo, y su autor SHALL recuperarlo al volver a entrar, aunque haya cerrado la sesión.

#### Scenario: Sin conexión
- **WHEN** `POST /api/entries` falla por red
- **THEN** se muestra «Sin conexión. La entrada no se ha guardado, pero lo que has escrito sigue aquí.» y el botón
  «Reintentar»
- **AND** los campos conservan lo escrito

#### Scenario: Error del servidor
- **WHEN** `POST /api/entries` responde `500`
- **THEN** se muestra «No se ha podido guardar. Inténtalo de nuevo.» y se conserva lo escrito

#### Scenario: La sesión ha terminado
- **WHEN** `POST /api/entries` responde `401` con `code` `SESSION_EXPIRED`
- **THEN** se muestra el acceso con el aviso de sesión caducada
- **AND** al volver a entrar y abrir el formulario, lo escrito sigue ahí

#### Scenario: Entra otro usuario
- **WHEN** queda un borrador sin guardar de un usuario y entra otro en el mismo navegador
- **THEN** su formulario está vacío
- **AND** cuando vuelve a entrar el primero, encuentra lo que había escrito

### Requirement: Reintento sin duplicar la entrada
Al reintentar con el mismo contenido, la SPA SHALL reutilizar la clave de idempotencia del intento que falló, también
después de cerrar el formulario o de recargar la app. Si el contenido ha cambiado desde ese intento, SHALL usar una
clave nueva. Si el servidor responde `409` con `IDEMPOTENCY_KEY_REUSED`, SHALL mostrar el error inesperado y usar una
clave nueva en el siguiente intento.

#### Scenario: Reintentar lo mismo
- **WHEN** tras un fallo de red se pulsa «Reintentar» sin cambiar nada
- **THEN** la petición lleva la misma `Idempotency-Key` que la que falló

#### Scenario: Reintentar tras corregir el texto
- **WHEN** tras un fallo se cambia «Cómo se dice» y se guarda
- **THEN** la petición lleva una `Idempotency-Key` nueva

#### Scenario: Borrador recuperado
- **WHEN** tras un fallo se recarga la app y se abre el formulario
- **THEN** los campos tienen lo que se había escrito y, al guardar sin cambios, la petición lleva la clave del intento
  que falló

#### Scenario: Borrador guardado
- **WHEN** un borrador recuperado se guarda con `201` o `200`
- **THEN** el borrador desaparece del dispositivo y el formulario queda vacío

### Requirement: Registro cómodo desde el móvil
A 390 px de ancho, el formulario SHALL usarse sin desplazamiento horizontal, con controles de al menos 44 px de alto y
texto de al menos 16 px en los campos, para que iOS no haga zoom. El botón flotante «Añadir» SHALL quedar al alcance
del pulgar, sobre la navegación inferior.

#### Scenario: Formulario a 390 px
- **WHEN** se abre el formulario a 390 px
- **THEN** los campos ocupan el ancho disponible sin desplazamiento horizontal y los textos de los campos miden al menos
  16 px

### Requirement: Acceso para añadir en todas las pantallas privadas
Toda pantalla privada de la SPA SHALL mostrar el acceso para registrar una entrada: el botón flotante «Añadir» sobre la
navegación inferior en móvil y «Nueva entrada» al principio del menú lateral en escritorio. Esto incluye las secciones
principales (Registros, Clases y Métricas), Ajustes y las pantallas que se abren desde ellas, como la clase en curso o
un detalle. En el móvil, las subpantallas a pantalla completa (como Pendientes, Ajustes y sus apartados) no tienen
navegación inferior ni botón flotante; en escritorio sí muestran «Nueva entrada». La pantalla de acceso MUST NOT
mostrarlo. En móvil, el botón flotante MUST NOT tapar el final del contenido: al desplazarse hasta abajo, el último
elemento SHALL quedar por encima del botón.

#### Scenario: Secciones principales
- **WHEN** con la sesión iniciada se abre `/`, `/clases` o `/metricas`
- **THEN** se ve el acceso «Nueva entrada»

#### Scenario: Ajustes en escritorio
- **WHEN** con la sesión iniciada se abre `/ajustes` o `/ajustes/etiquetas` a 1280 px
- **THEN** se ve «Nueva entrada» en el menú lateral

#### Scenario: Ajustes en el móvil
- **WHEN** con la sesión iniciada se abre `/ajustes` o `/ajustes/etiquetas` a 390 px
- **THEN** no se ve el botón flotante «Añadir»

#### Scenario: Pantallas que se añadan
- **WHEN** se revisa la definición de rutas de la app
- **THEN** toda ruta salvo `/acceso` está dentro del layout que muestra el acceso

#### Scenario: Pantalla de acceso
- **WHEN** se abre `/acceso`
- **THEN** no se ve el acceso para añadir

#### Scenario: Final del contenido en móvil
- **WHEN** a 390 px se desplaza hasta el final de una pantalla con contenido
- **THEN** el último elemento queda visible por encima del botón flotante «Añadir»

### Requirement: Añadir sin perder la pantalla en la que estoy
Abrir el formulario «Nueva entrada», guardar una o varias entradas y cerrarlo SHALL dejar la pantalla como estaba: la
misma ruta, los mismos parámetros de búsqueda (los filtros y la búsqueda activos) y la misma posición de desplazamiento.

#### Scenario: Con filtros activos
- **WHEN** en `/?tipo=error` se abre «Nueva entrada», se guarda una entrada y se cierra el formulario
- **THEN** la ruta sigue siendo `/?tipo=error`

#### Scenario: Desplazamiento
- **WHEN** a mitad de una lista larga se abre «Nueva entrada», se guarda y se cierra
- **THEN** la lista sigue en la misma posición

### Requirement: Atajo de teclado para una entrada nueva
Con teclado físico, la tecla N, sin Ctrl, Cmd ni Alt, SHALL abrir el formulario «Nueva entrada» igual que el botón, sin
cambiar de pantalla y sin escribir la letra en ningún campo. El atajo MUST NOT actuar si el foco está en un campo
editable (texto, área de texto, desplegable o contenido editable), si hay un diálogo, una hoja o un menú abiertos, o si
la tecla se mantiene pulsada. En escritorio, el tooltip de «Nueva entrada» SHALL decir «Nueva entrada (N)» y la tecla
MUST NOT dibujarse en el botón; el atajo SHALL anunciarse a los lectores de pantalla sin cambiar el nombre accesible del
botón.

#### Scenario: Abrir con N
- **WHEN** en `/metricas`, sin el foco en ningún campo, se pulsa N
- **THEN** se abre «Nueva entrada» con el foco en «Lo que dije», que está vacío
- **AND** la ruta sigue siendo `/metricas`

#### Scenario: Escribiendo en un campo
- **WHEN** el foco está en un campo de texto de la pantalla y se pulsa N
- **THEN** la n se escribe en ese campo y no se abre «Nueva entrada»

#### Scenario: Con un diálogo o un menú abiertos
- **WHEN** el menú «Más opciones» o una hoja están abiertos y se pulsa N
- **THEN** no se abre «Nueva entrada»

#### Scenario: Con modificadores
- **WHEN** se pulsa Ctrl+N, Cmd+N o Alt+N
- **THEN** no se abre «Nueva entrada»

#### Scenario: Se anuncia el atajo
- **WHEN** se muestra el acceso «Nueva entrada»
- **THEN** su nombre accesible es «Nueva entrada», anuncia el atajo N y en escritorio su tooltip dice «Nueva entrada
  (N)», sin ninguna tecla dibujada en el botón

### Requirement: Refrescar lo que se ve al guardar una entrada
Cuando `POST /api/entries` responde `201` o `200`, se haya guardado desde el acceso de cualquier pantalla o desde otro
formulario de registro, la SPA SHALL dar por desactualizado todo lo que muestra entradas o datos que salen de ellas: la
tabla y los listados de entradas con sus filtros y su búsqueda, el recuento de pendientes, la clase en curso con sus
entradas y contadores (también en su banda o tarjeta) y las métricas. Lo que se está viendo SHALL volver a pedirse al
servidor en ese momento, con los mismos filtros, de modo que la entrada nueva aparezca solo donde le corresponda. Lo que
no se está viendo SHALL volver a pedirse al mostrarse. Mientras se refresca, cada vista SHALL seguir mostrando lo que
tenía, sin el esqueleto de carga, y si el refresco falla SHALL conservarlo. El formulario MUST NOT esperar al refresco
para confirmar el guardado. Los datos que no dependen de las entradas MUST NOT volver a pedirse, y si el guardado falla
nada se vuelve a pedir.

#### Scenario: La entrada cumple los filtros de la tabla
- **WHEN** se está viendo la tabla filtrada y se guarda una entrada que cumple los filtros
- **THEN** la tabla se vuelve a pedir con los mismos filtros y la entrada aparece en ella

#### Scenario: La entrada no cumple los filtros de la tabla
- **WHEN** se está viendo la tabla filtrada y se guarda una entrada que no cumple los filtros
- **THEN** la tabla se vuelve a pedir con los mismos filtros y la entrada no aparece en ella

#### Scenario: Clase en curso
- **WHEN** hay una clase en curso y se guarda una entrada desde cualquier pantalla
- **THEN** la lista de entradas de la clase y sus contadores, también los de su banda o tarjeta, se vuelven a pedir

#### Scenario: Métricas
- **WHEN** se está viendo Métricas y se guarda una entrada
- **THEN** las métricas se vuelven a pedir

#### Scenario: Lo que no se está viendo
- **WHEN** se guarda una entrada en `/metricas` y después se vuelve a `/`, que ya se había cargado
- **THEN** la tabla se vuelve a pedir al mostrarse

#### Scenario: Reintento ya registrado
- **WHEN** `POST /api/entries` responde `200` a un reintento
- **THEN** se refresca lo mismo que con `201`

#### Scenario: Sin esperar al refresco
- **WHEN** se guarda una entrada y la vista que se está viendo tarda en responder
- **THEN** el formulario muestra «Guardada. Ya puedes apuntar la siguiente.» sin esperarla
- **AND** la vista sigue mostrando lo que tenía, sin el esqueleto de carga, hasta que llega la respuesta

#### Scenario: El refresco falla
- **WHEN** tras guardar, la vista que se está viendo no se puede volver a pedir
- **THEN** sigue mostrando lo que tenía

#### Scenario: Datos que no dependen de las entradas
- **WHEN** se guarda una entrada
- **THEN** la comprobación de la sesión y los demás datos que no salen de las entradas no se vuelven a pedir

#### Scenario: El guardado falla
- **WHEN** `POST /api/entries` falla por red o por un error del servidor
- **THEN** no se vuelve a pedir nada

### Requirement: Nueva entrada con una clase en curso
Mientras haya una clase en curso, el formulario «Nueva entrada» de la hoja (o del diálogo de escritorio) SHALL
mostrar, bajo las frases y el selector de tipo y desde cualquier pantalla, el campo «Clase» fijo: el nombre de la clase
en curso, el distintivo «En curso» y un candado con la etiqueta accesible «No se puede cambiar mientras la clase esté en
curso», sin opción de cambiarla, y debajo el texto «Mientras la clase esté en curso, lo que apuntes se guarda en
ella.». La SPA MUST NOT enviar la clase en la petición: la asigna el servidor. Si el servidor devuelve la entrada
asociada a una clase, el aviso de guardado SHALL ser «Guardada en la clase. Ya puedes apuntar la siguiente.»; si la
devuelve sin clase, el de siempre, «Guardada. Ya puedes apuntar la siguiente.». Sin clase en curso, el formulario no
muestra el campo «Clase».

#### Scenario: Hoja con clase en curso
- **WHEN** hay en curso «Clase con Sarah» y en «Registros» se pulsa «Añadir»
- **THEN** la hoja «Nueva entrada» muestra, bajo las frases y el selector, «Clase», «Clase con Sarah», «En curso» y el
  candado, sin «Cambiar»
- **AND** debajo dice «Mientras la clase esté en curso, lo que apuntes se guarda en ella.»

#### Scenario: Guardada en la clase
- **WHEN** con clase en curso se guarda una entrada y el servidor la devuelve con `classSessionId`
- **THEN** la petición no lleva la clase y el aviso es «Guardada en la clase. Ya puedes apuntar la siguiente.»

#### Scenario: La clase terminó en otro dispositivo
- **WHEN** la hoja mostraba la clase en curso y el servidor devuelve la entrada con `classSessionId` `null`
- **THEN** el aviso es «Guardada. Ya puedes apuntar la siguiente.»
- **AND** la app vuelve a pedir la clase en curso y la hoja deja de mostrar el campo «Clase»

#### Scenario: Sin clase en curso
- **WHEN** no hay ninguna clase en curso y se abre la hoja «Nueva entrada»
- **THEN** no se ve el campo «Clase»

### Requirement: Tarjeta de entrada
La SPA SHALL mostrar una entrada en móvil con la tarjeta del sistema base: arriba, el distintivo del tipo («Error» en
naranja o «Mejora» en azul), un punto ámbar con el nombre accesible «Pendiente» si le faltan datos y la hora (`HH:MM`,
hora local de `occurredAt`); después, lo que se dijo, tachado y en naranja si es un error o en gris si es una mejora; la
forma correcta, con el fragmento que cambia resaltado con el marcador amarillo; la explicación, si la tiene, y al pie
sus etiquetas, cada una como un chip neutro. Mientras las entradas no tengan tipo, toda entrada SHALL mostrarse como
«Error».

#### Scenario: Error con fragmento corregido
- **WHEN** se muestra la entrada «She explained me the problem.» → «She explained the problem to me.», sin explicación,
  apuntada a las 18:35
- **THEN** la tarjeta muestra «Error», el punto ámbar «Pendiente» y «18:35»
- **AND** «She explained me the problem.» se ve tachada y en «She explained the problem to me.» se resalta «the
  problem to me»

#### Scenario: Corrección de una palabra
- **WHEN** se muestra «The bridge was build in 1990.» → «The bridge was built in 1990.»
- **THEN** solo «built» va resaltada

#### Scenario: Con explicación y etiquetas
- **WHEN** la entrada tiene la explicación «Age goes with the verb to be» y la etiqueta Gramática
- **THEN** la tarjeta muestra la explicación bajo la forma correcta, el chip neutro «Gramática» al pie y no lleva el
  punto de pendiente

### Requirement: Tabla de entradas
La SPA SHALL mostrar entradas en escritorio en una tabla con las columnas «Hora», «Tipo», «Lo que dije» (tachado si es
un error), «Cómo se dice» y «Etiquetas», que muestra un chip neutro por cada etiqueta de la entrada y, si está
pendiente, «Pendiente». Si no cabe, la tabla SHALL desplazarse en horizontal dentro de su caja, sin desplazar la
página.

#### Scenario: Fila de una entrada
- **WHEN** se muestra en la tabla la entrada «I have 30 years.» → «I am 30 years old.», sin explicación y con la
  etiqueta Gramática, de las 18:06
- **THEN** su fila tiene «18:06», «Error», «I have 30 years.» tachada, «I am 30 years old.», el chip «Gramática» y
  «Pendiente»

### Requirement: Formulario fijo de entrada
La SPA SHALL ofrecer, para pantallas de escritorio que lo necesiten, un formulario de entrada fijo en la página con el
mismo comportamiento que la hoja «Nueva entrada» (campos, etiquetas, teclado, validación, envío, reintento sin duplicar
y borrador), con «Lo que dije» y «Cómo se dice» uno debajo del otro, «Añadir explicación y etiquetas», que despliega la
explicación y el selector de etiquetas, «Guardar» (con la tecla Enter indicada en su tooltip, «Guardar (Enter)», y no
dibujada en el botón) y una pista que pone la pantalla que lo usa. Su borrador sin guardar SHALL guardarse aparte del de
la hoja, para que lo escrito en uno no aparezca en el otro.

#### Scenario: Teclado
- **WHEN** en el formulario fijo se pulsa Enter en «Lo que dije» y después en «Cómo se dice»
- **THEN** el foco pasa a «Cómo se dice» y después se envía `POST /api/entries`

#### Scenario: Etiquetas en el formulario fijo
- **WHEN** se pulsa «Añadir explicación y etiquetas», se elige «Vocabulario» y se guarda
- **THEN** el cuerpo de `POST /api/entries` lleva `tagIds` con el `id` de Vocabulario

#### Scenario: Borrador separado
- **WHEN** falla el guardado en el formulario fijo y se abre la hoja «Nueva entrada»
- **THEN** la hoja no muestra lo escrito en el formulario fijo
- **AND** al recargar la pantalla, el formulario fijo lo recupera

### Requirement: Abrir la edición de una entrada
Cada entrada de la lista de la clase en curso SHALL ofrecer el acceso «Editar entrada», y las pendientes SHALL ofrecer
además «Completar». Los dos SHALL abrir el formulario «Editar entrada» con los valores actuales de la entrada, en una
hoja inferior en móvil o en un diálogo centrado desde 900 px, sin cambiar de ruta. Con «Editar entrada», el foco SHALL
ir a «Lo que dije»; con «Completar», el foco SHALL ir a lo primero que le falte a la entrada: la explicación, que
SHALL estar desplegada, o, si ya la tiene, el primer chip del selector de etiquetas.

#### Scenario: Editar en móvil
- **WHEN** en la clase en curso a 390 px se pulsa «Editar entrada» en una entrada
- **THEN** se abre la hoja «Editar entrada» con su «Lo que dije», su «Cómo se dice», su explicación y sus etiquetas
- **AND** la ruta no cambia

#### Scenario: Completar una pendiente sin explicación
- **WHEN** se pulsa «Completar» en una entrada pendiente sin explicación
- **THEN** se abre «Editar entrada» con el campo «Explicación» visible y con el foco

#### Scenario: Completar una pendiente sin etiquetas
- **WHEN** se pulsa «Completar» en una entrada con explicación y sin etiquetas
- **THEN** se abre «Editar entrada» con el foco en el primer chip de «Etiquetas»

#### Scenario: Editar en escritorio
- **WHEN** en escritorio se pulsa «Editar entrada» en una fila
- **THEN** se abre el diálogo «Editar entrada» con los valores de esa entrada

### Requirement: Formulario de edición
El formulario «Editar entrada» SHALL tener los mismos campos y el mismo comportamiento de teclado que «Nueva entrada»:
«Lo que dije» y «Cómo se dice», obligatorias, en inglés y sin corrección automática, «Explicación», opcional, y
«Etiquetas», siempre a la vista. La explicación SHALL verse desplegada si la entrada tiene una; si no, SHALL quedar tras
«Añadir explicación», salvo al abrir con «Completar». El formulario MUST NOT ofrecer ningún campo para cambiar la fecha
de la entrada. Mientras a la entrada le falte algo para estar completa, el formulario SHALL indicarlo: «Pendiente:
falta la explicación», «Pendiente: faltan las etiquetas» o «Pendiente: falta la explicación y las etiquetas», y SHALL
actualizarlo mientras se escribe y se eligen etiquetas.

#### Scenario: Entrada con explicación
- **WHEN** se abre «Editar entrada» de una entrada con explicación y etiquetas
- **THEN** se ven «Lo que dije», «Cómo se dice», «Explicación» y «Etiquetas» con sus valores, «Cancelar» y «Guardar
  cambios»
- **AND** no hay ningún campo de fecha ni ningún aviso de pendiente

#### Scenario: Entrada pendiente
- **WHEN** se abre «Editar entrada» de una entrada sin explicación y sin etiquetas
- **THEN** se ve «Pendiente: falta la explicación y las etiquetas» y la acción «Añadir explicación»

#### Scenario: Se escribe la explicación que faltaba
- **WHEN** en esa entrada se escribe una explicación
- **THEN** el aviso pasa a «Pendiente: faltan las etiquetas»

#### Scenario: Se elige la etiqueta que faltaba
- **WHEN** después se elige «Gramática»
- **THEN** deja de verse el aviso de pendiente

### Requirement: Guardar los cambios
Al guardar, la SPA SHALL enviar `PATCH /api/entries/{id}` solo con los campos que han cambiado, sin los espacios de
alrededor; si se ha borrado la explicación, SHALL enviar `explanation` vacía. Mientras espera, el botón SHALL mostrar
«Guardando…», MUST NOT admitir otro envío y la hoja MUST NOT cerrarse. Si no ha cambiado nada, SHALL cerrar el
formulario sin enviar nada. Cuando el servidor responde `200`, SHALL cerrar el formulario, mostrar «Cambios guardados.»
y SHALL mostrar en las listas la entrada tal como la devuelve el servidor, sin recargar la página.

#### Scenario: Corregir la forma correcta
- **WHEN** se cambia «Cómo se dice» a «  I am 30 years old » y se pulsa «Guardar cambios»
- **THEN** se envía `PATCH /api/entries/{id}` con el cuerpo `{ "correctedText": "I am 30 years old" }` y la cabecera
  `X-XSRF-TOKEN`
- **AND** al responder `200`, el formulario se cierra, se muestra «Cambios guardados.» y la lista muestra la nueva forma
  correcta

#### Scenario: Guardar con Intro
- **WHEN** con un cambio hecho se pulsa Intro en «Cómo se dice»
- **THEN** se envía `PATCH /api/entries/{id}`

#### Scenario: Borrar la explicación
- **WHEN** se vacía la explicación de una entrada y se guarda
- **THEN** el cuerpo es `{ "explanation": "" }`

#### Scenario: Sin cambios
- **WHEN** se pulsa «Guardar cambios» sin haber cambiado nada, o solo con espacios añadidos alrededor
- **THEN** el formulario se cierra y no se envía ninguna petición

#### Scenario: Guardando
- **WHEN** `PATCH /api/entries/{id}` aún no ha respondido
- **THEN** el botón muestra «Guardando…», ni el botón ni Intro envían otra vez y «Cancelar» no cierra la hoja

### Requirement: Completar una entrada pendiente
Cuando el servidor responde a la edición de una entrada que estaba pendiente con `pending` `false`, la SPA SHALL
mostrar «Entrada completada.» en lugar de «Cambios guardados.», y la entrada SHALL dejar de verse como pendiente en las
listas.

#### Scenario: Se completa la explicación
- **WHEN** se escribe la explicación de una entrada pendiente y el servidor responde `200` con `pending` `false`
- **THEN** se muestra «Entrada completada.»
- **AND** la entrada deja de llevar el distintivo «Pendiente» en la lista de la clase

### Requirement: Cancelar sin cambiar la entrada
«Cancelar», «Cerrar», la tecla Escape o un toque fuera del formulario SHALL cerrarlo sin enviar nada y descartando lo
editado: la entrada SHALL quedar como estaba. Al volver a abrirlo, SHALL mostrar los valores guardados.

#### Scenario: Cancelar con cambios
- **WHEN** se cambia «Lo que dije» y se pulsa «Cancelar»
- **THEN** el formulario se cierra sin enviar ninguna petición y la lista sigue mostrando el valor anterior

#### Scenario: Volver a abrir
- **WHEN** tras cancelar se vuelve a abrir «Editar entrada» de esa entrada
- **THEN** los campos tienen los valores guardados, no los descartados

### Requirement: Campos obligatorios al editar
Si al guardar «Lo que dije» o «Cómo se dice» están vacías o solo tienen espacios, la SPA SHALL marcar cada campo que
falta con el mismo mensaje que al crear la entrada, llevar el foco al primero y MUST NOT enviar nada, conservando lo
escrito en los demás campos. Si el servidor responde `400` con `VALIDATION_ERROR`, SHALL marcar los campos que indica
`errors`.

#### Scenario: Se borra la forma correcta
- **WHEN** se vacía «Cómo se dice» y se pulsa «Guardar cambios»
- **THEN** «Cómo se dice» se marca como inválido con «Escribe cómo se dice» y recibe el foco
- **AND** no se envía nada y el formulario sigue abierto

#### Scenario: El servidor rechaza un campo
- **WHEN** `PATCH /api/entries/{id}` responde `400` con `code` `VALIDATION_ERROR` y un error para `explanation`
- **THEN** «Explicación» se marca como inválida y lo escrito se conserva

### Requirement: Fallo al guardar los cambios
Si `PATCH /api/entries/{id}` falla por red, la SPA SHALL mostrar «Sin conexión. Los cambios no se han guardado, pero
siguen aquí.»; si responde con un error del servidor u otro inesperado, «No se han podido guardar los cambios.
Inténtalo de nuevo.». En los dos casos SHALL conservar lo editado y cambiar el botón a «Reintentar», que vuelve a
enviar los cambios. Si responde `404` con `ENTRY_NOT_FOUND`, SHALL cerrar el formulario, mostrar «Esta entrada ya no
existe.» y refrescar las listas. Un `401` de sesión terminada SHALL llevar al acceso como en el resto de la app.

#### Scenario: Sin conexión
- **WHEN** `PATCH /api/entries/{id}` falla por red
- **THEN** se muestra «Sin conexión. Los cambios no se han guardado, pero siguen aquí.» y el botón «Reintentar»
- **AND** los campos conservan lo editado

#### Scenario: Reintentar
- **WHEN** tras el fallo se pulsa «Reintentar» y el servidor responde `200`
- **THEN** se envía el mismo cuerpo que falló, el formulario se cierra y se muestra «Cambios guardados.»

#### Scenario: Error del servidor
- **WHEN** `PATCH /api/entries/{id}` responde `500`
- **THEN** se muestra «No se han podido guardar los cambios. Inténtalo de nuevo.» y se conserva lo editado

#### Scenario: La entrada ya no existe
- **WHEN** `PATCH /api/entries/{id}` responde `404` con `code` `ENTRY_NOT_FOUND`
- **THEN** el formulario se cierra y se muestra «Esta entrada ya no existe.»

#### Scenario: La sesión ha terminado
- **WHEN** `PATCH /api/entries/{id}` responde `401` con `code` `SESSION_EXPIRED`
- **THEN** se muestra el acceso con el aviso de sesión caducada

### Requirement: Edición cómoda desde el móvil
A 390 px de ancho, el formulario «Editar entrada» SHALL usarse sin desplazamiento horizontal, con controles de al menos
44 px de alto y texto de al menos 16 px en los campos. Los accesos «Editar entrada» y «Completar» SHALL tener al menos
44 px de área táctil y un nombre accesible.

#### Scenario: Formulario a 390 px
- **WHEN** se abre «Editar entrada» a 390 px con una explicación larga
- **THEN** los campos ocupan el ancho disponible sin desplazamiento horizontal y los textos de los campos miden al menos
  16 px

### Requirement: Etiquetas al registrar una entrada
La hoja «Nueva entrada» y el formulario fijo SHALL ofrecer el selector de etiquetas. Al guardar, la SPA SHALL enviar en
`POST /api/entries` el campo `tagIds` con los `id` de las etiquetas elegidas, y MUST NOT enviarlo si no hay ninguna.
Se SHALL poder guardar sin etiquetas. Tras guardar, la selección SHALL quedar vacía con el resto del formulario. Las
etiquetas SHALL formar parte del borrador que se guarda en el dispositivo si falla el guardado, y del contenido que
decide si un reintento reutiliza la clave de idempotencia: con las mismas etiquetas, en cualquier orden, la misma
clave; con otras, una clave nueva.

#### Scenario: Guardar con etiquetas
- **WHEN** se escribe «I arrived to Madrid» → «I arrived in Madrid», se eligen «Preposiciones» y «Gramática» y se guarda
- **THEN** el cuerpo de `POST /api/entries` lleva `tagIds` con los `id` de las dos etiquetas

#### Scenario: Guardar sin etiquetas
- **WHEN** se guarda una entrada sin elegir ninguna etiqueta
- **THEN** el cuerpo de `POST /api/entries` no lleva `tagIds` y la entrada se guarda

#### Scenario: Listo para la siguiente
- **WHEN** `POST /api/entries` responde `201`
- **THEN** ningún chip queda elegido

#### Scenario: Reintento con las mismas etiquetas
- **WHEN** tras un fallo de red se pulsa «Reintentar» sin cambiar nada
- **THEN** la petición lleva la misma `Idempotency-Key` y los mismos `tagIds`

#### Scenario: Cambiar las etiquetas tras un fallo
- **WHEN** tras un fallo se elige otra etiqueta y se guarda
- **THEN** la petición lleva una `Idempotency-Key` nueva

#### Scenario: Borrador recuperado con etiquetas
- **WHEN** tras un fallo con «Gramática» elegida se recarga la app y se abre «Nueva entrada»
- **THEN** «Gramática» sigue elegida

### Requirement: Etiquetas al editar una entrada
El formulario «Editar entrada» SHALL mostrar el selector con las etiquetas de la entrada elegidas. Al guardar, la SPA
SHALL enviar `tagIds` en `PATCH /api/entries/{id}` solo si el conjunto de etiquetas ha cambiado, con la lista completa
de las elegidas, y una lista vacía si se han quitado todas. Elegir las mismas etiquetas que tenía MUST NOT contar como
un cambio.

#### Scenario: Abrir con sus etiquetas
- **WHEN** se abre «Editar entrada» de una entrada con Gramática
- **THEN** el chip «Gramática» está elegido

#### Scenario: Añadir una etiqueta
- **WHEN** en una entrada con Gramática se elige además «Artículos» y se pulsa «Guardar cambios»
- **THEN** el cuerpo de `PATCH /api/entries/{id}` es `{ "tagIds": [<id de Gramática>, <id de Artículos>] }`, en
  cualquier orden

#### Scenario: Quitar todas las etiquetas
- **WHEN** se quita la única etiqueta de una entrada y se guarda
- **THEN** el cuerpo de `PATCH /api/entries/{id}` es `{ "tagIds": [] }`

#### Scenario: Quitar y volver a poner
- **WHEN** se quita «Gramática», se vuelve a elegir y se pulsa «Guardar cambios» sin otros cambios
- **THEN** el formulario se cierra sin enviar ninguna petición

### Requirement: Etiqueta que ya no existe
Si `POST /api/entries` o `PATCH /api/entries/{id}` responde `404` con `code` `TAG_NOT_FOUND`, la SPA SHALL quitar de la
selección las etiquetas de `details.tagIds`, volver a pedir `GET /api/tags`, conservar todo lo demás que se haya
escrito y mostrar en el selector «Alguna etiqueta ya no existe y se ha quitado. Revisa las etiquetas y vuelve a
guardar.». MUST NOT reintentar sola ni cerrar el formulario. Un `404` con `code` `ENTRY_NOT_FOUND` SHALL seguir
tratándose como una entrada que ya no existe.

#### Scenario: Al registrar
- **WHEN** se guarda una entrada con «Gramática» y «Artículos» y el servidor responde `404` `TAG_NOT_FOUND` con
  `details.tagIds` igual al `id` de Artículos
- **THEN** «Artículos» deja de estar elegida, «Gramática» sigue elegida, las frases siguen escritas y se ve el aviso
- **AND** se vuelve a pedir `GET /api/tags`

#### Scenario: Al editar
- **WHEN** `PATCH /api/entries/{id}` responde `404` con `code` `TAG_NOT_FOUND`
- **THEN** la hoja «Editar entrada» sigue abierta, con lo editado y el aviso

### Requirement: Campo «Clase» al registrar sin clase en curso
Sin una clase en curso, el formulario «Nueva entrada» SHALL mostrar, bajo las frases y el selector de tipo, el campo
«Clase» con «Sin clase» y el botón «Cambiar». Al guardar con «Sin clase», la SPA SHALL enviar `POST /api/entries` sin
`classSession`. Al guardar con una clase elegida, SHALL enviar `classSession: { id }` con el `id` de esa clase. La
clase elegida SHALL mantenerse tras guardar mientras la hoja siga abierta, y SHALL volver a «Sin clase» al cerrarla.

#### Scenario: Por defecto, sin clase
- **WHEN** no hay clase en curso y se abre «Nueva entrada»
- **THEN** el campo «Clase» dice «Sin clase» y tiene el botón «Cambiar»
- **AND** al guardar, la petición no lleva `classSession`

#### Scenario: Entrada de una clase pasada
- **WHEN** se elige «Clase del jue 8 oct» en el selector y se guarda
- **THEN** la petición lleva `classSession.id` igual al `id` de esa clase
- **AND** tras guardar, las frases quedan vacías y el campo sigue en «Clase del jue 8 oct»

#### Scenario: Se cierra la hoja
- **WHEN** después de guardar en una clase pasada se cierra la hoja y se vuelve a abrir
- **THEN** el campo «Clase» dice «Sin clase»

### Requirement: Campo «Clase» fijo con una clase en curso
Con una clase en curso, el campo «Clase» de «Nueva entrada» SHALL mostrarse fijo con la clase, el distintivo «En
curso» y un candado, sin «Cambiar», y debajo «Mientras la clase esté en curso, lo que apuntes se guarda en ella.».
La SPA SHALL enviar el alta sin `classSession` (la clase la asigna el servidor). En «Editar entrada», con una clase en
curso, el campo SHALL mostrarse fijo con la clase de la entrada (o «Sin clase») y el candado, y debajo «Podrás cambiar
la clase de esta entrada cuando termine la que está en curso.», y la edición MUST NOT enviar `classSession`.

#### Scenario: Nueva entrada con clase en curso
- **WHEN** hay una clase en curso «Clase con Sarah» y se abre «Nueva entrada»
- **THEN** el campo dice «Clase con Sarah» con «En curso» y el candado, y no hay botón «Cambiar»
- **AND** al guardar, la petición no lleva `classSession`

#### Scenario: Editar con clase en curso
- **WHEN** hay una clase en curso y se abre «Editar entrada» de una entrada de otra clase
- **THEN** el campo muestra la clase de la entrada con el candado, sin «Cambiar», y el texto «Podrás cambiar la clase
  de esta entrada cuando termine la que está en curso.»

#### Scenario: Empieza una clase con la hoja abierta
- **WHEN** se ha elegido una clase pasada y, antes de guardar, la consulta de la clase en curso devuelve una clase
- **THEN** el campo pasa a fijo con la clase en curso y la elección anterior se descarta

### Requirement: La fecha se avisa y no se edita
Los formularios de entrada MUST NOT tener un campo de fecha. Al registrar con una clase pasada elegida, el formulario
SHALL avisar bajo el campo «Clase»: «Se apuntará hoy a las HH:MM, después de que terminara la clase. Aparecerá
marcada así en ella.», con la hora actual. Al editar, si la clase elegida es distinta de la actual y la fecha de la
entrada es posterior al fin de esa clase, SHALL avisar: «Conserva su fecha, <día> a las <HH:MM>, posterior a esa
clase. Aparecerá como apuntada después.».

#### Scenario: Aviso al elegir una clase pasada
- **WHEN** a las 21:15 se elige «Clase con Sarah», que terminó a las 19:05
- **THEN** bajo el campo se lee «Se apuntará hoy a las 21:15, después de que terminara la clase. Aparecerá marcada así
  en ella.»

#### Scenario: Aviso al mover una entrada
- **WHEN** se edita una entrada del mar 13 oct a las 18:14 y se elige «Clase del jue 8 oct», que terminó a las 20:28
  del jue 8 oct
- **THEN** bajo el campo se lee «Conserva su fecha, mar 13 oct a las 18:14, posterior a esa clase. Aparecerá como
  apuntada después.»

#### Scenario: Sin aviso si queda dentro de la clase
- **WHEN** se edita una entrada y se vuelve a elegir la clase en la que se apuntó durante la clase
- **THEN** no hay aviso de fecha

### Requirement: Cambiar o quitar la clase al editar
Sin clase en curso, «Editar entrada» SHALL mostrar el campo «Clase» con la clase de la entrada (o «Sin clase») y
«Cambiar». Si al guardar la clase elegida es distinta de la de la entrada, la SPA SHALL enviar
`PATCH /api/entries/{id}` con `classSession: { id }` (`id` `null` para «Sin clase») junto a los demás cambios; si es la
misma, MUST NOT enviar `classSession`. Con solo el cambio de clase, «Guardar cambios» SHALL enviarlo igual.

#### Scenario: Mover a otra clase
- **WHEN** se edita una entrada de «Clase con Sarah», se elige «Clase del jue 8 oct» y se pulsa «Guardar cambios»
- **THEN** la petición lleva solo `classSession.id` igual al `id` de «Clase del jue 8 oct»

#### Scenario: Quitar la clase
- **WHEN** se edita una entrada de una clase, se elige «Sin clase» y se guarda
- **THEN** la petición lleva `classSession` con `id` `null`

#### Scenario: Volver a elegir la misma clase
- **WHEN** se abre el selector, se elige la clase que la entrada ya tiene y se guarda sin más cambios
- **THEN** la hoja se cierra sin enviar nada

### Requirement: La clase forma parte del reintento
La clase elegida SHALL formar parte del contenido que decide si un reintento reutiliza la clave de idempotencia:
cambiar de clase tras un fallo SHALL usar una clave nueva, y reintentar con la misma clase y las mismas frases SHALL
reutilizar la clave. El borrador guardado en el dispositivo tras un fallo SHALL incluir la clase elegida y
recuperarla; un borrador guardado antes de este cambio se recupera con «Sin clase».

#### Scenario: Reintento con la misma clase
- **WHEN** falla el guardado de una entrada en una clase pasada y se pulsa «Reintentar»
- **THEN** la petición lleva la misma `Idempotency-Key` y la misma `classSession`

#### Scenario: Cambio de clase tras un fallo
- **WHEN** falla el guardado, se elige otra clase y se guarda
- **THEN** la petición lleva una `Idempotency-Key` nueva

#### Scenario: Borrador recuperado
- **WHEN** falla el guardado de una entrada en «Clase del jue 8 oct» y se recarga la app
- **THEN** al abrir «Nueva entrada» se recuperan las frases y el campo dice «Clase del jue 8 oct»

### Requirement: Una clase ha empezado o ya no existe
Si el servidor responde `409` con `code` `CLASS_SESSION_ALREADY_ACTIVE` al registrar o al editar, la SPA SHALL
conservar lo escrito, volver a pedir la clase en curso para que el campo pase a fijo y avisar: al registrar, «Ha
empezado una clase. La entrada se guardará en ella.», y al editar, «Hay una clase en curso: podrás cambiar la clase de
esta entrada cuando termine.». Al registrar, el siguiente «Guardar» SHALL enviar el alta sin `classSession`; al
editar, la clase vuelve a la de la entrada. Si responde `404` con `code` `CLASS_SESSION_NOT_FOUND`, SHALL conservar lo
escrito, volver el campo a «Sin clase» (o a la clase de la entrada) y avisar «Esa clase ya no existe. Elige otra.».

#### Scenario: Empieza una clase en otro dispositivo
- **WHEN** se guarda una entrada con una clase pasada elegida y el servidor responde `409`
  `CLASS_SESSION_ALREADY_ACTIVE`
- **THEN** las frases siguen escritas, se lee «Ha empezado una clase. La entrada se guardará en ella.» y el campo
  muestra la clase en curso fija
- **AND** al pulsar «Guardar», la petición no lleva `classSession` y usa una clave nueva

#### Scenario: Mover con una clase en curso
- **WHEN** se guarda un cambio de clase y el servidor responde `409` `CLASS_SESSION_ALREADY_ACTIVE`
- **THEN** la hoja sigue abierta con lo editado, se lee «Hay una clase en curso: podrás cambiar la clase de esta
  entrada cuando termine.» y el campo queda fijo en la clase de la entrada

#### Scenario: Clase que ya no existe
- **WHEN** el servidor responde `404` `CLASS_SESSION_NOT_FOUND`
- **THEN** lo escrito se conserva, el campo vuelve a «Sin clase» y se lee «Esa clase ya no existe. Elige otra.»

### Requirement: Distintivo «Apuntada después» en la tarjeta y la tabla
La tarjeta y la fila de una entrada SHALL poder mostrar el distintivo gris «Apuntada después» junto a la fecha y la hora
de la entrada («mar 13 oct · 18:14») en lugar de solo la hora, cuando quien las pinta lo indique.

#### Scenario: Tarjeta apuntada después
- **WHEN** se pinta la tarjeta de una entrada del mar 13 oct a las 18:14 marcada como apuntada después
- **THEN** muestra «Apuntada después» y «mar 13 oct · 18:14»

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
dispositivo), cada grupo con una cabecera en caja normal: «Hoy», «Ayer» o el día con el formato «Vie 3 oct». Cada
tarjeta SHALL mostrar, en este orden:
- arriba a la izquierda, el distintivo «Error» (naranja) o «Mejora» (azul); arriba a la derecha, el punto ámbar
  «Pendiente» si la entrada está pendiente, la hora (`HH:MM`) y el botón «Opciones de la entrada» (⋮);
- lo que se dijo, tachado en naranja si es un error o en gris sin tachar si es una mejora;
- la forma correcta, con el fragmento que cambia resaltado en amarillo;
- la explicación en gris, cortada con «…» a partir de la segunda línea, solo si la tiene;
- las etiquetas como chips neutros, solo si tiene alguna.

Las tarjetas MUST NOT provocar desplazamiento horizontal a 390 px. En el encabezado SHALL verse el botón «Buscar» (lupa)
junto a «Más opciones». Mientras las entradas no tengan tipo, toda entrada SHALL mostrarse como «Error».

#### Scenario: Agrupación por días
- **WHEN** hay tres entradas de hoy, una de ayer y una del viernes 3 de octubre
- **THEN** se ven los grupos «Hoy» con tres tarjetas, «Ayer» con una y «Vie 3 oct» con una, en ese orden

#### Scenario: Entrada pendiente sin explicación ni etiquetas
- **WHEN** la entrada «Everybody were happy.» → «Everybody was happy.» de las 18:43 no tiene explicación ni etiquetas
- **THEN** su tarjeta muestra «Error», el punto ámbar «Pendiente» y «18:43», «Everybody were happy.» tachada, «was»
  resaltada, y ninguna línea de explicación ni de etiquetas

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

### Requirement: Contador de pendientes en la navegación
La navegación principal SHALL mostrar cuántas entradas pendientes tiene el propietario, según
`GET /api/entries/pending/count`. En móvil (< 900 px) SHALL ser un distintivo con el número sobre el icono de la
pestaña «Registros», y el nombre accesible de la pestaña SHALL ser «Registros, N pendientes» («Registros, 1
pendiente»). En escritorio (≥ 900 px) SHALL ser el número en ámbar al final de la fila «Registros» del menú lateral,
sin pastilla, como enlace a «Pendientes» con el nombre accesible y el tooltip «N pendientes» («1 pendiente»). Con 0
pendientes MUST NOT mostrarse ni el distintivo ni el número, y el nombre accesible de la pestaña SHALL ser «Registros».
Mientras no se conoce el número, o si no se ha podido cargar, MUST NOT mostrarse ni el distintivo ni el número.

#### Scenario: Tres pendientes en móvil
- **WHEN** el recuento es 3 y la pantalla mide 390 px
- **THEN** la pestaña «Registros» muestra el distintivo «3» sobre su icono y se anuncia como «Registros, 3 pendientes»

#### Scenario: Tres pendientes en escritorio
- **WHEN** el recuento es 3 y la pantalla mide 1280 px
- **THEN** al final de «Registros» del menú lateral aparece «3» en ámbar, con el tooltip «3 pendientes», y al pulsarlo
  se abre «Pendientes»

#### Scenario: Una pendiente
- **WHEN** el recuento es 1
- **THEN** el número se anuncia como «1 pendiente» y la pestaña como «Registros, 1 pendiente»

#### Scenario: Al día
- **WHEN** el recuento es 0
- **THEN** no hay distintivo en la pestaña ni número en el menú lateral

#### Scenario: Recuento no disponible
- **WHEN** la petición del recuento falla o aún no ha respondido
- **THEN** no se muestran ni el distintivo ni el número, y la navegación funciona igual

### Requirement: Banda de pendientes en Registros
En móvil, la pantalla «Registros» SHALL mostrar encima del listado, cuando hay pendientes, una sola fila blanca con un
punto ámbar, «N entradas por completar» («1 entrada por completar»), «Completar» y un chevron, sin icono de lápiz ni
texto de descripción. Toda la fila SHALL ser un enlace a «Pendientes». Sin pendientes, mientras no se conoce el
recuento, si falla, y en escritorio, MUST NOT mostrarse.

#### Scenario: Banda con tres pendientes
- **WHEN** el recuento es 3 y se abre «Registros» a 390 px
- **THEN** encima de las entradas aparece una fila con «3 entradas por completar» y «Completar», y tocarla abre
  «Pendientes»

#### Scenario: Banda con una pendiente
- **WHEN** el recuento es 1
- **THEN** la fila dice «1 entrada por completar»

#### Scenario: Sin banda
- **WHEN** el recuento es 0, o la pantalla mide 1280 px
- **THEN** «Registros» no muestra la fila

### Requirement: Pantalla «Pendientes»
La pantalla «Pendientes» (`/pendientes`) SHALL listar todas las entradas pendientes del propietario, de cualquier
clase o de ninguna, de la más antigua a la más reciente, con el título «Pendientes» y el subtítulo «N entradas por
completar, las más antiguas primero» («1 entrada por completar, …»). No SHALL tener pestaña propia: en escritorio
«Registros» SHALL aparecer como sección activa. En móvil SHALL tener un botón «Volver» (icono «←») a «Registros», el
botón «Completarlas todas» a todo el ancho y una tarjeta por entrada con su tipo, su fecha y hora («jue 8 oct ·
20:02»), lo que dijo (tachado en rojo si es error, en gris si es mejora), la forma correcta, el distintivo de lo que le
falta y el botón «Completar»; sin barra de navegación inferior ni botón «Añadir». En escritorio SHALL tener el enlace
«Registros» con «←», «Completarlas todas» a la derecha del título y una tabla con las columnas Fecha, Tipo, Lo que
dije, Cómo se dice, Le falta y una última solo para lectores («Acciones») con «Completar».

#### Scenario: Más antiguas primero
- **WHEN** hay pendientes del jueves 8 de octubre a las 20:02 y del martes 13 de octubre a las 18:35 y a las 18:43
- **THEN** se listan en ese orden y el subtítulo dice «3 entradas por completar, las más antiguas primero»

#### Scenario: Muchas pendientes
- **WHEN** hay 60 pendientes (más de una página del servidor)
- **THEN** la pantalla muestra las 60, de la más antigua a la más reciente, y el subtítulo dice «60 entradas por
  completar, las más antiguas primero»

#### Scenario: Tarjeta en móvil
- **WHEN** se abre «Pendientes» a 390 px con una entrada de error sin etiquetas
- **THEN** su tarjeta muestra «Error», «mar 13 oct · 18:43», «Everybody were happy.» tachada, «Everybody was happy.»,
  «Faltan las etiquetas» y «Completar», y no hay barra inferior ni botón «Añadir»

#### Scenario: Tabla en escritorio
- **WHEN** se abre «Pendientes» a 1280 px
- **THEN** se ve la tabla con Fecha, Tipo, Lo que dije, Cómo se dice y Le falta, «Completar» en cada fila, y
  «Registros» activa en el menú lateral

#### Scenario: Volver
- **WHEN** se pulsa «Volver» en móvil o «Registros» en escritorio
- **THEN** se abre «Registros»

### Requirement: Lo que le falta a cada entrada
Cada entrada de «Pendientes» SHALL indicar lo que le falta con un distintivo amarillo. En móvil: «Falta la
explicación», «Faltan las etiquetas» o «Faltan explicación y etiquetas». En la columna «Le falta» de escritorio:
«Explicación», «Etiquetas» o «Explicación y etiquetas». Una explicación en blanco MUST contar como que falta.

#### Scenario: Sin explicación
- **WHEN** una pendiente tiene etiquetas y no tiene explicación
- **THEN** muestra «Falta la explicación» en móvil y «Explicación» en escritorio

#### Scenario: Sin etiquetas
- **WHEN** una pendiente tiene explicación y no tiene etiquetas
- **THEN** muestra «Faltan las etiquetas» en móvil y «Etiquetas» en escritorio

#### Scenario: Sin ninguna de las dos
- **WHEN** a una pendiente le faltan la explicación y las etiquetas
- **THEN** muestra «Faltan explicación y etiquetas» en móvil y «Explicación y etiquetas» en escritorio

### Requirement: Completar desde «Pendientes»
«Completarlas todas» SHALL abrir el flujo «Completar pendientes» de #20 con todas las pendientes listadas, en el mismo
orden: «1 de N», barra de progreso, la entrada actual, «Explicación», «Etiquetas», «Saltar» y «Guardar y siguiente»
(«Guardar y terminar» en la última). En móvil SHALL ocupar toda la pantalla y en escritorio SHALL ser un diálogo sobre
la tabla. Cada entrada del flujo SHALL indicar su tipo y de qué clase es: «<título de la clase> · <fecha> · <hora>», o
«Clase del <fecha> · <hora>» si la clase no tiene título, o «<fecha> · <hora>» si no tiene clase o aún no se conoce.
«Completar» en una entrada SHALL abrir el mismo formulario solo para ella («1 de 1»). «Saltar» SHALL dejarla
pendiente y pasar a la siguiente; cerrar SHALL volver a «Pendientes»; al terminar SHALL volver a «Pendientes», que
muestra «Todo al día» si no queda ninguna.

#### Scenario: Completarlas todas
- **WHEN** hay 3 pendientes y se pulsa «Completarlas todas»
- **THEN** se abre «Completar pendientes» en «1 de 3» con la más antigua y «Guardar y siguiente»

#### Scenario: Entrada de una clase con título
- **WHEN** la entrada actual es de «Clase con Sarah», del martes 13 de octubre a las 18:35
- **THEN** el flujo muestra «Clase con Sarah · mar 13 oct · 18:35»

#### Scenario: Entrada de una clase sin título
- **WHEN** la entrada actual es de una clase sin título del jueves 8 de octubre, a las 20:02
- **THEN** el flujo muestra «Clase del jue 8 oct · 20:02»

#### Scenario: Completar una sola
- **WHEN** se pulsa «Completar» en una entrada
- **THEN** se abre «Completar pendientes» en «1 de 1» con esa entrada y «Guardar y terminar»

#### Scenario: Saltar
- **WHEN** se pulsa «Saltar» en «1 de 3»
- **THEN** pasa a «2 de 3» y la primera sigue en «Pendientes» y en el contador

#### Scenario: Terminar sin pendientes
- **WHEN** se guardan completas las 3 y se pulsa «Guardar y terminar» en la última
- **THEN** el flujo se cierra y «Pendientes» muestra «Todo al día»

#### Scenario: Cerrar
- **WHEN** se cierra el flujo en «2 de 3»
- **THEN** se vuelve a «Pendientes» con las que siguen pendientes

#### Scenario: Error al guardar
- **WHEN** falla el guardado de la entrada actual
- **THEN** el flujo sigue en ella con lo escrito, avisa del error y deja reintentar; la entrada sigue pendiente

### Requirement: Al completar una entrada
Cuando una entrada se guarda con explicación y al menos una etiqueta desde «Pendientes», SHALL desaparecer de la
lista, el contador y la banda SHALL bajar en uno y SHALL salir el aviso «Entrada completada» (verde, con una marca).
Si al guardar sigue pendiente, MUST seguir en la lista sin aviso, y el flujo SHALL señalar lo que falta como en #20.

#### Scenario: Completada
- **WHEN** con 3 pendientes se guarda la primera con explicación y etiquetas
- **THEN** sale «Entrada completada», la lista tiene 2, el subtítulo dice «2 entradas por completar, las más antiguas
  primero» y el contador dice 2

#### Scenario: Sigue pendiente
- **WHEN** se guarda una entrada con explicación y sin etiquetas
- **THEN** no sale el aviso, sigue en la lista y el flujo pide «Elige al menos una etiqueta para completar la entrada.»

### Requirement: Estados de «Pendientes»
Mientras carga, «Pendientes» SHALL mostrar el título, un estado oculto «Cargando tus pendientes…» y tres tarjetas (móvil)
o filas (escritorio) esqueleto con la forma de las dibujadas, sin subtítulo ni «Completarlas todas». Sin pendientes
SHALL mostrar una tarjeta con el círculo amarillo con una marca, «Todo al día» («al día» resaltado en amarillo) y
«Todas tus entradas tienen explicación y etiquetas.», con el botón «Volver a Registros» solo en móvil, sin subtítulo
ni «Completarlas todas». Si no se pueden cargar SHALL mostrar «No se han podido cargar tus pendientes.» con
«Reintentar», que vuelve a pedirlas.

#### Scenario: Todo al día en móvil
- **WHEN** no hay pendientes y se abre «Pendientes» a 390 px
- **THEN** se ve «Todo al día», «Todas tus entradas tienen explicación y etiquetas.» y «Volver a Registros», que abre
  «Registros»

#### Scenario: Todo al día en escritorio
- **WHEN** no hay pendientes y se abre «Pendientes» a 1280 px
- **THEN** se ve la misma tarjeta sin «Volver a Registros» y el chip del menú lateral dice «Al día»

#### Scenario: Error y reintento
- **WHEN** falla la carga de las pendientes
- **THEN** se ve «No se han podido cargar tus pendientes.» y, al pulsar «Reintentar», se vuelven a pedir y se muestran

### Requirement: Pendientes al día con el resto de la app
El contador, la banda y la pantalla «Pendientes» SHALL reflejar cualquier alta, edición o borrado de entradas hecho en
la app, venga de donde venga («Editar entrada», el resumen de una clase, el detalle de #61, «Añadir»), sin recargar
la página.

#### Scenario: Completada desde otra pantalla
- **WHEN** con 3 pendientes se completa una desde «Editar entrada» en Registros
- **THEN** el contador y la banda pasan a 2 y, al abrir «Pendientes», ya no está

#### Scenario: Nueva entrada sin explicación
- **WHEN** se añade una entrada sin explicación
- **THEN** el contador y la banda suben en uno

### Requirement: Elegir si la entrada es un error o una mejora
Los formularios «Nueva entrada» SHALL llevar el selector segmentado «Tipo de entrada» con dos opciones, «Error» y
«Mejora», y «Error» SHALL estar marcado al abrirlos. Elegir una opción SHALL costar un toque y la opción marcada SHALL
verse en blanco con el texto de su color (naranja «Error», azul «Mejora») y la otra en gris, sin puntos de color. El
selector SHALL ir:
- en la hoja de móvil (menos de 900 px), bajo las frases y encima del campo «Clase», ocupando todo el ancho;
- en el diálogo de escritorio (desde 900 px), bajo las frases, en la misma fila que el campo «Clase» y a su izquierda.

El selector SHALL ser un grupo de opciones accesible: se recorre con Tab, se cambia con las flechas y anuncia cuál está
marcada.

#### Scenario: Error por defecto en móvil
- **WHEN** a 390 px se abre «Nueva entrada»
- **THEN** bajo «Cómo se dice» se ve el selector con «Error» marcado y «Mejora» sin marcar, encima del campo «Clase»
- **AND** el segundo campo se llama «Cómo se dice»

#### Scenario: Selector en la cabecera en escritorio
- **WHEN** en escritorio se abre «Nueva entrada»
- **THEN** la cabecera solo tiene el título y «Cerrar»; el selector, con «Error» marcado, está bajo las frases, en una
  fila con el campo «Clase» a su derecha

#### Scenario: Teclado
- **WHEN** con el foco en «Error» se pulsa la flecha derecha
- **THEN** queda marcada «Mejora» y el foco pasa a ella

### Requirement: Formulario de una mejora
Con «Mejora» elegida, el formulario SHALL mostrar el texto «Era correcta, pero se puede decir de forma más natural.»
justo bajo el selector (en escritorio, bajo la fila del selector y la clase) y el segundo campo SHALL llamarse «Cómo
sonaría más natural». Los campos, los límites, las validaciones y los avisos SHALL ser los mismos que en un error.
Cambiar de tipo SHALL conservar todo lo escrito y elegido (frases, explicación, etiquetas y clase).

#### Scenario: Elegir mejora
- **WHEN** en «Nueva entrada» se elige «Mejora»
- **THEN** aparece «Era correcta, pero se puede decir de forma más natural.» y el segundo campo pasa a llamarse «Cómo
  sonaría más natural»

#### Scenario: Cambiar de tipo sin perder lo escrito
- **WHEN** se escribe «It is expected that the guys will come this afternoon» en «Lo que dije», se elige «Mejora» y
  luego «Error»
- **THEN** «Lo que dije» conserva el texto, desaparece el texto de ayuda y el segundo campo vuelve a «Cómo se dice»

#### Scenario: Mejora sin forma mejorada
- **WHEN** con «Mejora» elegida se guarda sin rellenar el segundo campo
- **THEN** no se envía nada y se marca ese campo como obligatorio, igual que en un error

### Requirement: Registrar el tipo elegido
Al guardar, la SPA SHALL enviar el tipo elegido en `POST /api/entries` (`type` `ERROR` o `IMPROVEMENT`). Tras guardar,
el formulario SHALL volver a «Error» para la siguiente entrada, aunque la anterior fuera una mejora; la clase elegida
se conserva como hasta ahora. Un borrador sin guardar SHALL conservar su tipo al volver a abrir el formulario, y un
borrador guardado antes de este cambio SHALL abrirse como «Error». Repetir el guardado tras un fallo con otro tipo
SHALL contar como otro contenido (clave de idempotencia nueva).

#### Scenario: Registrar una mejora
- **WHEN** con «Mejora» elegida se escribe «It is expected that the guys will come this afternoon» y «The guys are
  expected to come this afternoon» y se guarda
- **THEN** se envía `POST /api/entries` con esas frases y `type` `IMPROVEMENT`

#### Scenario: Vuelve a error tras guardar
- **WHEN** se guarda una mejora y la hoja queda lista para la siguiente
- **THEN** el selector marca «Error», no hay texto de ayuda y el segundo campo se llama «Cómo se dice»

#### Scenario: Error por defecto al enviar
- **WHEN** se guarda sin tocar el selector
- **THEN** se envía `type` `ERROR`

### Requirement: Diálogo «Nueva entrada» de escritorio
Desde 900 px, «Nueva entrada» SHALL abrirse en un diálogo de hasta 600 px de ancho, centrado en horizontal y anclado a
56 px del borde superior, de modo que al crecer se alargue hacia abajo sin moverse. Contiene, en este orden:
- la cabecera, con el título «Nueva entrada» y el botón «Cerrar» (✕, con el tooltip «Cerrar (Esc)»);
- «Lo que dije» y el segundo campo, uno debajo del otro;
- la fila del selector de tipo y el campo «Clase» y, con «Mejora», el texto de ayuda;
- «Añadir explicación y etiquetas», que despliega la explicación y las etiquetas;
- al pie, fijo, «Cancelar» y «Guardar». La tecla Enter se indica en el tooltip de «Guardar» («Guardar (Enter)») y MUST
  NOT dibujarse en el botón.

«Cerrar», «Cancelar» y `Esc` SHALL cerrarlo sin guardar.

#### Scenario: Diálogo de escritorio
- **WHEN** en escritorio se abre «Nueva entrada» sin clase en curso
- **THEN** se ven el título y «Cerrar» en la cabecera, las dos frases una debajo de otra, la fila con el selector y
  «Clase» con «Sin clase», «Añadir explicación y etiquetas», «Cancelar» y «Guardar» sin ninguna tecla dibujada

#### Scenario: Cancelar
- **WHEN** en el diálogo se pulsa «Cancelar», «Cerrar» o `Esc`
- **THEN** el diálogo se cierra sin guardar

#### Scenario: Explicación y etiquetas
- **WHEN** se pulsa «Añadir explicación y etiquetas»
- **THEN** aparecen la explicación y las etiquetas bajo la fila del selector y la clase, y el diálogo se alarga hacia
  abajo sin cambiar su borde superior

### Requirement: Cambiar el tipo al editar
«Editar entrada» SHALL llevar el mismo selector con el tipo actual de la entrada marcado y en el mismo sitio que al
registrar: en móvil, bajo las frases y encima del campo «Clase»; en escritorio, bajo las frases, en la fila del campo
«Clase». El diálogo de escritorio SHALL tener «Cerrar» (✕) en la cabecera; «Cerrar», «Cancelar» y `Esc` lo cierran sin
guardar. Con «Mejora», SHALL mostrar el texto de ayuda y «Cómo sonaría más natural» como al registrar. Al guardar, la
SPA SHALL enviar `type` en `PATCH /api/entries/{id}` solo si el tipo ha cambiado; si no ha cambiado nada, SHALL cerrar
sin enviar, como hasta ahora.

#### Scenario: De error a mejora
- **WHEN** en «Editar entrada» de un error se elige «Mejora» y se pulsa «Guardar cambios»
- **THEN** se envía `PATCH` solo con `type` `IMPROVEMENT` y, tras guardar, la entrada se ve como mejora

#### Scenario: Editar una mejora
- **WHEN** se abre «Editar entrada» de una mejora
- **THEN** el selector marca «Mejora», se ve el texto de ayuda y el segundo campo se llama «Cómo sonaría más natural»

#### Scenario: Editar en escritorio
- **WHEN** en escritorio se abre «Editar entrada»
- **THEN** el selector está bajo las frases, en la fila del campo «Clase», y la cabecera tiene el título y «Cerrar»

### Requirement: Error y mejora se distinguen al verlas
Toda entrada que se pinta (tarjeta, fila de tabla y las vistas que reutilicen el mismo tratamiento) SHALL mostrar su
tipo: un error, con el distintivo naranja «Error» y la frase original tachada en rojo; una mejora, con el distintivo
azul «Mejora» y la frase original en gris sin tachar. En los dos, la parte corregida SHALL ir resaltada con el marcador
amarillo. Al cambiar el tipo de una entrada, su distintivo y su frase SHALL actualizarse sin recargar.

#### Scenario: Mejora en la lista de la clase
- **WHEN** la clase tiene la mejora «It is expected that the guys will come this afternoon»
- **THEN** su tarjeta (móvil) o fila (escritorio) muestra «Mejora» en azul y la frase original en gris, sin tachar

#### Scenario: Error en la lista de la clase
- **WHEN** la clase tiene un error
- **THEN** muestra «Error» en naranja y la frase original tachada en rojo

### Requirement: Eliminar desde el menú de una entrada
El menú «Opciones de la entrada» (⋮) de cada tarjeta y de cada fila de «Registros» SHALL tener, bajo «Editar entrada»,
el elemento «Eliminar entrada» en rojo: en móvil con el icono de la papelera, y en escritorio sin icono y con el tooltip
«Eliminar entrada (Supr)», sin la tecla dibujada. Elegirlo SHALL cerrar el menú y eliminar la entrada sin pedir
confirmación.

#### Scenario: Eliminar desde el menú en móvil
- **WHEN** en móvil se pulsa ⋮ en la tarjeta de «She explained me the problem.» y se elige «Eliminar entrada»
- **THEN** el menú se cierra, la tarjeta desaparece y aparece el aviso «Entrada eliminada» con «Deshacer»

#### Scenario: Menú en escritorio
- **WHEN** en escritorio se abre el menú ⋮ de una fila
- **THEN** muestra «Editar entrada» y, debajo, «Eliminar entrada» en rojo, sin ninguna tecla dibujada y con el tooltip
  «Eliminar entrada (Supr)»

### Requirement: Eliminar con la tecla Supr en escritorio
En la tabla de «Registros» de escritorio, pulsar `Supr` con el foco dentro de una fila (su enlace, su botón ⋮ o su menú
abierto) SHALL eliminar la entrada de esa fila sin confirmación, igual que «Eliminar entrada». `Supr` MUST NOT eliminar
nada si el foco está en un campo de texto, si hay una hoja o un diálogo abiertos, o si el foco no está en una fila.

#### Scenario: Supr sobre una fila
- **WHEN** en escritorio el foco está en el enlace de la fila de «She explained the problem to me.» y se pulsa `Supr`
- **THEN** la fila desaparece y aparece «Entrada eliminada» con «Deshacer»

#### Scenario: Supr mientras se escribe
- **WHEN** el foco está en un campo de texto de la hoja «Editar entrada» y se pulsa `Supr`
- **THEN** no se elimina ninguna entrada

### Requirement: Eliminar desde la hoja «Editar entrada»
La hoja «Editar entrada» SHALL tener al pie, bajo los botones de guardar, el botón rojo «Eliminar entrada» con el icono
de la papelera, en móvil y en escritorio (donde la hoja es un diálogo), se abra desde «Registros», desde una clase en
curso o pasada, o en el modo «Completar». Pulsarlo SHALL cerrar la hoja y eliminar la entrada sin confirmación, descartando lo que se estuviera
editando. Mientras se guardan cambios, el botón MUST NOT poder pulsarse.

#### Scenario: Eliminar desde la hoja
- **WHEN** se abre «Editar entrada» de una entrada y se pulsa «Eliminar entrada»
- **THEN** la hoja se cierra, la entrada desaparece y aparece «Entrada eliminada» con «Deshacer»

#### Scenario: Diálogo de escritorio
- **WHEN** en escritorio se abre «Editar entrada» desde el menú ⋮ de una fila
- **THEN** el diálogo muestra «Eliminar entrada» al pie

#### Scenario: Modo «Completar» desde una clase pasada
- **WHEN** se abre la hoja de una entrada pendiente de una clase pasada para completarla
- **THEN** la hoja muestra «Eliminar entrada» al pie

### Requirement: Aviso «Entrada eliminada» con «Deshacer»
Cuando el servidor confirma la eliminación, la entrada SHALL desaparecer de donde se mostraba y SHALL aparecer el aviso
oscuro del sistema base con el texto «Entrada eliminada» y el botón amarillo «Deshacer» con su icono, durante 6
segundos. «Deshacer» SHALL recuperar la entrada, que vuelve a su sitio con todos sus datos (textos, explicación,
etiquetas, clase y fecha), y cerrar el aviso. Si se elimina otra entrada mientras el aviso está visible, el aviso SHALL
pasar a la nueva entrada (un solo aviso, con 6 segundos nuevos) y la anterior MUST NOT poder recuperarse. En móvil el
aviso SHALL verse encima del botón flotante «Añadir»; en escritorio, abajo a la derecha.

#### Scenario: Deshacer
- **WHEN** se elimina una entrada y se pulsa «Deshacer» antes de 6 segundos
- **THEN** el aviso se cierra y la entrada vuelve a su sitio, con su explicación, sus etiquetas y su clase

#### Scenario: El aviso desaparece
- **WHEN** se elimina una entrada y pasan 6 segundos sin pulsar «Deshacer»
- **THEN** el aviso desaparece y la entrada sigue eliminada

#### Scenario: Eliminar otra con el aviso visible
- **WHEN** se elimina la entrada A y, con su aviso visible, se elimina la entrada B
- **THEN** se ve un solo aviso «Entrada eliminada», y «Deshacer» recupera B

#### Scenario: Posición del aviso en móvil
- **WHEN** aparece el aviso a 390 px
- **THEN** se ve entero encima del botón «Añadir», sin taparlo

### Requirement: Fallo al eliminar
Si la eliminación falla, la entrada MUST NOT desaparecer y SHALL aparecer el aviso de error (fondo naranja claro, texto
naranja oscuro, anunciado como alerta) «No se ha podido eliminar. La entrada sigue ahí.» con el botón subrayado
«Reintentar», que vuelve a intentar eliminarla. Si la entrada ya no existe en el servidor, SHALL dejar de mostrarse y
aparecer el aviso «Esta entrada ya no existe.», como en la edición.

#### Scenario: Error y reintento
- **WHEN** se elige «Eliminar entrada» sin conexión
- **THEN** la entrada sigue en su sitio y aparece «No se ha podido eliminar. La entrada sigue ahí.» con «Reintentar»;
  con la conexión de vuelta, «Reintentar» la elimina y aparece «Entrada eliminada» con «Deshacer»

#### Scenario: Entrada que ya no existe
- **WHEN** se elimina una entrada que ya se había eliminado desde otro sitio
- **THEN** desaparece y aparece «Esta entrada ya no existe.»

### Requirement: Fallo al deshacer
Si recuperar la entrada falla, la entrada SHALL seguir eliminada y SHALL aparecer el aviso de error
«No se ha podido deshacer. La entrada sigue eliminada.» con «Reintentar», que vuelve a intentar recuperarla.

#### Scenario: Error al deshacer
- **WHEN** se pulsa «Deshacer» sin conexión
- **THEN** la entrada sigue sin verse y aparece el aviso de error con «Reintentar»; con la conexión de vuelta,
  «Reintentar» la recupera y vuelve a su sitio

### Requirement: Una entrada eliminada deja de verse y de contar en toda la app
Tras eliminar una entrada (y tras deshacerlo), la SPA SHALL refrescar todo lo que muestra entradas o datos que salen de
ellas: «Registros», las entradas y los contadores de su clase (en curso o pasada), el listado de clases, los pendientes
y su contador, y las métricas. Si la entrada estaba abierta en el detalle, el detalle SHALL cerrarse y quedar
«Registros».

#### Scenario: Contadores de la clase
- **WHEN** se elimina una entrada pendiente de la clase en curso desde la hoja «Editar entrada»
- **THEN** la entrada desaparece de la clase y sus contadores bajan en uno, también el de pendientes

#### Scenario: Detalle abierto en escritorio
- **WHEN** en escritorio el detalle de una entrada está abierto y se pulsa `Supr` en su fila
- **THEN** el detalle se cierra, la URL queda en `/` y aparece «Entrada eliminada» con «Deshacer»

### Requirement: Lectura del detalle
En lectura, el detalle SHALL mostrar, de arriba abajo:
- en la cabecera, a la izquierda, el distintivo «Error» o «Mejora» y la fecha con el formato «Hoy · 18:20», «Ayer ·
  19:05» o «Vie 3 oct · 18:20» (zona del dispositivo); a la derecha, los botones «Entrada anterior», «Entrada
  siguiente» y «Cerrar» (en escritorio, con los títulos «Entrada anterior (←)», «Entrada siguiente (→)» y «Cerrar
  (Esc)»);
- el bloque «Lo que dije» con la frase original, tachada si es un error y en gris sin tachar si es una mejora;
- el bloque «Cómo se dice» (error) o «Cómo sonaría más natural» (mejora) con la forma correcta y el fragmento que
  cambia resaltado en amarillo;
- el bloque «Explicación» con la explicación completa, sin cortar;
- el bloque «Etiquetas» con los chips neutros de sus etiquetas;
- el bloque «Repaso» con su estado de repaso (capacidad `practice`);
- la tarjeta «Clase» con el nombre de la clase (su título o, sin título, «Clase del <día>», como en «Clases») y el
  enlace «Ir a la clase», en tinta, o con «Sin clase» y sin enlace si la entrada no tiene clase;
- un pie fijo con el botón oscuro «Editar entrada» (en escritorio, con el tooltip «Editar entrada (E)» y sin la tecla
  dibujada en el botón).

Los títulos de los bloques y de la tarjeta SHALL verse en caja normal y en gris, no en mayúsculas. El contenido SHALL
desplazarse dentro del detalle sin mover la cabecera ni el pie.

#### Scenario: Entrada completa
- **WHEN** se abre la entrada «I have 30 years» → «I am 30 years old», de hoy a las 18:20, con explicación y la
  etiqueta «Gramática», de la clase sin título del viernes 21 de noviembre
- **THEN** se ven «Error» y «Hoy · 18:20», «I have 30 years» tachada, «Cómo se dice» con el cambio resaltado, la
  explicación entera, el chip «Gramática», el bloque «Repaso» y, debajo, la tarjeta «Clase» con «Clase del vie 21 nov» e
  «Ir a la clase», como en `H155-Detalle-movil` y `H155-Detalle-escritorio`

#### Scenario: Explicación larga
- **WHEN** la explicación ocupa diez líneas
- **THEN** se ve entera, sin «…», y el contenido se desplaza dentro del detalle

#### Scenario: Entrada sin clase
- **WHEN** la entrada no pertenece a ninguna clase
- **THEN** la tarjeta «Clase» muestra «Sin clase» y no hay enlace «Ir a la clase»

#### Scenario: Ir a la clase
- **WHEN** se pulsa «Ir a la clase» en una entrada de una clase pasada
- **THEN** se abre el detalle de esa clase (`/clases/<id>`); si es la clase en curso, la pantalla de la clase en curso

### Requirement: Entrada pendiente en el detalle
Si la entrada no tiene explicación, el bloque «Explicación» SHALL mostrar la acción «Añadir explicación» (con un +, en
tinta y sin fondo); si no tiene etiquetas, el bloque «Etiquetas» SHALL mostrar la acción «Añadir etiquetas». Cada
acción SHALL abrir «Editar entrada» con el foco en ese campo: la explicación o las etiquetas.

#### Scenario: Pendiente sin explicación ni etiquetas
- **WHEN** se abre una entrada sin explicación ni etiquetas
- **THEN** se ven «Añadir explicación» y «Añadir etiquetas» en sus bloques, sin ningún aviso de color
- **AND** al pulsar «Añadir explicación» el detalle pasa a «Editar entrada» con el foco en «Explicación (opcional)»

### Requirement: Navegar entre entradas
Los botones ‹ («Entrada anterior») y › («Entrada siguiente») de la cabecera, y en escritorio las teclas ← y →, SHALL
cambiar el detalle a la entrada anterior o siguiente según el orden de la lista visible de «Registros», con los
criterios de la lista que haya aplicados. En la primera entrada, ‹ y ← SHALL estar desactivados; en la última, › y →
también, salvo que queden entradas por cargar, en cuyo caso SHALL cargarse la tanda siguiente y pasar a su primera
entrada. Los botones y las teclas MUST NOT funcionar mientras se edita. Moverse entre entradas MUST NOT añadir pasos al
historial: volver atrás cierra el detalle.

#### Scenario: Siguiente entrada
- **WHEN** en el detalle de la segunda entrada de la lista se pulsa «Entrada siguiente»
- **THEN** el detalle muestra la tercera entrada y, en escritorio, la fila resaltada es la tercera

#### Scenario: Primera entrada
- **WHEN** se abre la primera entrada de la lista
- **THEN** «Entrada anterior» está desactivado y ← no hace nada

#### Scenario: Última entrada cargada con más por cargar
- **WHEN** hay 45 entradas, se han cargado 20 y se pulsa › en la vigésima
- **THEN** se carga la tanda siguiente y el detalle muestra la vigésima primera

#### Scenario: Atrás tras navegar
- **WHEN** se abre una entrada, se pasa a la siguiente dos veces y se vuelve atrás
- **THEN** el detalle se cierra y se ve «Registros»

### Requirement: Editar en el sitio
«Editar entrada» (y en escritorio la tecla `E`, fuera de un campo de texto) SHALL convertir el detalle, en el mismo
sitio, en el formulario «Editar entrada»: cabecera con el título «Editar entrada» y el botón ✕ «Cancelar la edición»;
los campos «Lo que dije», «Cómo se dice» (error) o «Cómo sonaría más natural» (mejora), «Explicación (opcional)»
(área de texto, siempre visible, con el cursor al entrar) y «Etiquetas» como chips del catálogo que se marcan y
desmarcan; y el pie «Cancelar» y «Guardar cambios» (en escritorio, con los tooltips «Cancelar (Esc)» y «Guardar cambios
(Ctrl+Enter)», sin teclas dibujadas en los botones). La edición MUST NOT ofrecer cambiar la clase ni la fecha.

`Ctrl+Enter` SHALL guardar desde cualquier campo; `Enter` SHALL hacer salto de línea en la explicación y MUST NOT
guardar en ningún campo. Al guardar, SHALL enviarse solo lo que ha cambiado y, si va bien, el detalle SHALL volver a
lectura con la entrada guardada y el aviso verde «Cambios guardados», y la entrada SHALL verse actualizada en
«Registros», en su clase, en pendientes y en métricas sin recargar; si deja de estar pendiente, deja de contar como
tal. Guardar sin ningún cambio SHALL volver a lectura sin aviso.

#### Scenario: Completar la explicación
- **WHEN** en una entrada pendiente se pulsa «Editar entrada», se escribe la explicación, se marca «Gramática» y se
  pulsa «Guardar cambios»
- **THEN** el detalle vuelve a lectura con la explicación, el chip «Gramática» y el aviso «Cambios guardados», y la
  tarjeta de «Registros» deja de mostrar el punto de pendiente

#### Scenario: Guardar con el teclado
- **WHEN** en escritorio, editando la explicación, se pulsa `Ctrl+Enter`
- **THEN** se guardan los cambios

#### Scenario: Enter en la explicación
- **WHEN** editando la explicación se pulsa `Enter`
- **THEN** se añade un salto de línea y no se guarda

#### Scenario: Atajo E
- **WHEN** en escritorio, con el panel en lectura y el foco fuera de un campo de texto, se pulsa `E`
- **THEN** el panel pasa a «Editar entrada»

### Requirement: Campos obligatorios al editar en el detalle
Si al guardar «Lo que dije» o la forma correcta están vacíos o solo con espacios, la SPA MUST NOT enviar nada; SHALL
marcar el campo en rojo con «Escribe lo que dijiste» o «Escribe la forma correcta» debajo y llevar el foco al primero
que falla. El mensaje SHALL desaparecer al escribir en el campo.

#### Scenario: Forma correcta vacía
- **WHEN** se borra la forma correcta y se pulsa «Guardar cambios»
- **THEN** no se hace ninguna petición y el campo se marca en rojo con «Escribe la forma correcta»

### Requirement: Cambios sin guardar
Con cambios sin guardar (algún campo o etiqueta distinto de lo guardado), «Cancelar», ✕ «Cancelar la edición»,
`Esc`, deslizar la hoja, volver atrás, pasar a otra entrada o hacer clic en otra fila de la tabla SHALL abrir el
diálogo «¿Descartar los cambios?» con el texto «Lo que has cambiado en esta entrada no se ha guardado.» y los botones
«Seguir editando» y «Descartar» (rojo). «Seguir editando» (o `Esc`) SHALL cerrar el diálogo y dejar la edición como
estaba; «Descartar» SHALL deshacer los cambios y completar lo que se había pedido (volver a lectura, cerrar o cambiar
de entrada). Sin cambios, esas acciones SHALL hacerse sin preguntar. En móvil el diálogo cubre la pantalla con su velo;
en escritorio, solo el panel.

#### Scenario: Cancelar con cambios
- **WHEN** se cambia la explicación y se pulsa «Cancelar»
- **THEN** aparece «¿Descartar los cambios?»; con «Descartar» el detalle vuelve a lectura con la explicación de antes

#### Scenario: Seguir editando
- **WHEN** en el diálogo se pulsa «Seguir editando»
- **THEN** el diálogo se cierra y los campos conservan lo escrito

#### Scenario: Otra fila con cambios
- **WHEN** en escritorio, editando con cambios, se hace clic en otra fila
- **THEN** aparece el diálogo y la entrada no cambia hasta pulsar «Descartar»

#### Scenario: Cancelar sin cambios
- **WHEN** se pulsa «Editar entrada» y después «Cancelar» sin tocar nada
- **THEN** el detalle vuelve a lectura sin diálogo

### Requirement: Fallo al guardar desde el detalle
Si guardar falla por la red o por el servidor, el detalle SHALL seguir en edición con todo lo escrito y mostrar el
aviso «No se han podido guardar los cambios.» con el botón «Reintentar», que vuelve a guardar. Si al guardar la entrada
ya no existe, el detalle SHALL cerrarse con el aviso «Esta entrada ya no existe.» de la edición de #12.

#### Scenario: Sin conexión
- **WHEN** se pulsa «Guardar cambios» sin conexión
- **THEN** aparece «No se han podido guardar los cambios.» con «Reintentar» y los campos siguen con lo escrito

#### Scenario: Reintentar
- **WHEN** vuelve la conexión y se pulsa «Reintentar»
- **THEN** se guardan los cambios y aparece «Cambios guardados»

### Requirement: Carga del detalle
Al abrir una entrada que ya está en el listado, el detalle SHALL mostrarse al momento con sus datos y completar el
bloque «Repaso» y la tarjeta «Clase», en gris hasta entonces, en cuanto llegan. Al abrir `/entradas/<id>` sin la entrada cargada (enlace directo o recarga), SHALL
mostrar la hoja o el panel con bloques esqueleto mientras llega. Si no se puede cargar, SHALL mostrar «No se ha podido
cargar la entrada» con «Reintentar». Si la entrada no existe o se elimina desde otro sitio mientras está abierta, el
detalle SHALL cerrarse y quedar «Registros».

#### Scenario: Entrada ya cargada
- **WHEN** se abre una entrada del listado y su detalle aún no ha llegado
- **THEN** se ven sus frases y sus etiquetas, y el bloque «Repaso» en gris, sin decir «Nueva»

#### Scenario: Fallo al cargar
- **WHEN** el servidor no responde al abrir el detalle de una entrada que no estaba cargada
- **THEN** se ve «No se ha podido cargar la entrada» con «Reintentar», y «Reintentar» la vuelve a pedir

#### Scenario: Entrada que ya no existe
- **WHEN** se abre `/entradas/<id>` de una entrada que no existe
- **THEN** el detalle se cierra y la URL queda en `/`

### Requirement: Cambiar el tipo desde el detalle
En la edición, encima de los campos, SHALL haber el selector «Tipo de entrada» con «Error» y «Mejora», marcado con el
tipo de la entrada. Cambiarlo SHALL cambiar en el momento la etiqueta del campo («Cómo se dice» o «Cómo sonaría más
natural») y, al guardar, el distintivo y cómo se pinta «Lo que dije». Cambiar el tipo cuenta como cambio sin guardar.

#### Scenario: Pasar a mejora
- **WHEN** en la edición de un error se elige «Mejora» y se guarda
- **THEN** la etiqueta del campo pasa a «Cómo sonaría más natural» al elegirla y, tras guardar, se ve el distintivo
  «Mejora» y «Lo que dije» sin tachar

### Requirement: Eliminar desde el detalle
El pie de lectura SHALL tener el botón rojo «Eliminar entrada» bajo «Editar entrada» en móvil, y «Eliminar» a la
izquierda del pie en escritorio. Pulsarlo SHALL eliminar la entrada sin confirmación, cerrar el detalle y mostrar
«Entrada eliminada · Deshacer», como en #41.

#### Scenario: Eliminar
- **WHEN** se pulsa «Eliminar entrada» en el detalle
- **THEN** el detalle se cierra, la entrada desaparece de «Registros» y aparece «Entrada eliminada» con «Deshacer»

### Requirement: Filtros de «Registros»
«Registros» SHALL poder filtrarse por cinco filtros, siempre en este orden: **Periodo**, **Tipo**, **Etiquetas**,
**Clase** y **Pendientes**.
- Periodo: «Esta semana» (de lunes a domingo), «Este mes» (del día 1 al último), «Últimos 3 meses» (desde el mismo día
  de hace tres meses hasta hoy) o «Personalizado» con «Desde» y «Hasta», todo en la zona del dispositivo y con los dos
  días incluidos. Con una sola fecha, el periodo queda abierto por el otro lado; sin ninguna, no hay filtro de periodo.
  «Hasta» MUST NOT poder ser anterior a «Desde».
- Tipo: Error o Mejora; «Todos» es sin filtro.
- Etiquetas: una o varias del catálogo y, al final, «Sin etiqueta»; salen las entradas que tengan cualquiera de ellas
  o, con «Sin etiqueta», las que no tienen ninguna.
- Clase: una sola clase o «Sin clase»; «Todas las clases» es sin filtro.
- Pendientes: solo las entradas pendientes de completar, con el mismo criterio que la pantalla «Pendientes».

Los filtros SHALL combinarse entre sí (una entrada cumple todos los activos). El listado MUST mantener el orden de la
más reciente a la más antigua y la carga por tandas de «Registros».

#### Scenario: Filtros combinados
- **WHEN** se eligen «Este mes», «Error» y las etiquetas «Gramática» y «Tiempos verbales»
- **THEN** el listado muestra solo los errores de este mes que tienen «Gramática» o «Tiempos verbales», de la más
  reciente a la más antigua

#### Scenario: Rango abierto
- **WHEN** en «Personalizado» solo se indica «Desde» 1 de octubre
- **THEN** el listado muestra las entradas del 1 de octubre en adelante

#### Scenario: Hasta anterior a desde
- **WHEN** «Desde» es el 15 de octubre
- **THEN** el selector de «Hasta» no permite elegir un día anterior al 15 de octubre

#### Scenario: Sin etiqueta
- **WHEN** se elige «Sin etiqueta» en el filtro de etiquetas
- **THEN** el listado muestra solo las entradas sin ninguna etiqueta

#### Scenario: Sin etiqueta y una etiqueta
- **WHEN** se eligen «Gramática» y «Sin etiqueta»
- **THEN** el listado muestra las entradas con «Gramática» y las que no tienen ninguna etiqueta

### Requirement: Filtros en el móvil
Por debajo de 900 px, el encabezado de «Registros» SHALL mostrar, entre «Buscar» y «Más opciones», el botón de filtros
(icono de líneas) con el nombre accesible «Filtros» o «Filtros, N activos» («1 activo») y, con filtros activos, un
distintivo negro con el número de filtros activos (las etiquetas cuentan como un filtro). Al pulsarlo SHALL abrirse un
panel en hoja inferior alta con el título «Filtros», el botón «Cerrar sin aplicar» (✕) y, solo si hay algo marcado en el
panel, «Quitar filtros»; y las secciones, en este orden: «Periodo» (chips «Esta semana», «Este mes», «Últimos 3 meses»
y «Personalizado»; tocar el marcado lo desmarca; «Personalizado» muestra «Desde» y «Hasta»), «Tipo» («Todos», «Error»,
«Mejora»), «Etiquetas» (un chip conmutable con ✓ por etiqueta y, debajo, «Con cualquiera de ellas»), «Clase»
(desplegable que muestra «Todas las clases» o la elegida) y «Pendientes» («Solo las que falta completar» con un
interruptor). El pie SHALL mostrar «Ver N entradas» («Ver 1 entrada»; «Ninguna entrada» si es 0), con N actualizado
mientras se elige. Los cambios del panel MUST aplicarse solo al pulsar el botón del pie; «Quitar filtros» del panel
desmarca todo en el panel, y cerrarlo con ✕, tocando fuera o con Escape MUST NOT cambiar los filtros aplicados.

#### Scenario: Aplicar desde el panel
- **WHEN** en el panel se marcan «Este mes» y «Gramática» y el pie dice «Ver 12 entradas»
- **THEN** al pulsarlo se cierra el panel, el listado muestra esas 12 entradas y el botón de filtros muestra «2»

#### Scenario: Cerrar sin aplicar
- **WHEN** se cambian filtros en el panel y se cierra con ✕
- **THEN** los filtros aplicados y el listado no cambian, y al reabrir el panel muestra los aplicados

#### Scenario: Ninguna entrada
- **WHEN** lo elegido en el panel no deja ninguna entrada
- **THEN** el pie dice «Ninguna entrada»

#### Scenario: Panel sin nada marcado
- **WHEN** se abre el panel sin ningún filtro marcado
- **THEN** no se ve «Quitar filtros»; al marcar «Este mes», aparece

### Requirement: Filtros activos en el móvil
Por debajo de 900 px y con algún filtro activo, bajo el encabezado SHALL verse una fila desplazable en horizontal con un
chip oscuro por filtro activo, en el orden de los filtros, con su valor y un botón ✕ con el nombre «Quitar filtro
<valor>»; debajo, «N entradas» («1 entrada») a la izquierda y «Quitar filtros» a la derecha. El ✕ de un chip MUST
quitar solo ese filtro y «Quitar filtros» todos, al momento. Sin filtros activos no se ve nada de esto.

#### Scenario: Quitar un filtro
- **WHEN** están activos «Este mes» y «Gramática» y se pulsa «Quitar filtro Gramática»
- **THEN** solo queda «Este mes», el listado se actualiza y el distintivo pasa a «1»

### Requirement: Filtros en escritorio
Desde 900 px, bajo el título «Registros» SHALL verse una sola barra con, en este orden: el campo de búsqueda, los chips
«Periodo», «Tipo», «Etiquetas», «Clase» y «Pendientes» y, al final de la fila, un hueco reservado para el contador y
«Quitar filtros». Un chip inactivo es blanco con borde gris y su nombre. Uno activo SHALL llevar fondo amarillo claro y
borde de tinta, con su nombre, « · » y su valor («Periodo · Este mes», «Tipo · Error», «Clase · Sin clase»); en
«Etiquetas», el valor SHALL ser el nombre de la etiqueta si hay una sola («Etiquetas · Gramática») y el número de
etiquetas elegidas si hay varias («Etiquetas · 2»). «Pendientes» activo dice solo «Pendientes».

Cada chip salvo «Pendientes» SHALL abrir un desplegable de 300 px cuyo cambio se aplica al momento:
- «Periodo», «Tipo» y «Clase» son de una sola elección: la opción elegida lleva ✓ a la derecha y el desplegable SHALL
  cerrarse al elegir, salvo «Personalizado», que muestra «Desde» y «Hasta» y deja el desplegable abierto;
- «Etiquetas» es de varias: cada etiqueta SHALL tener una casilla, el desplegable SHALL quedarse abierto mientras se
  marcan y al pie SHALL verse «Con cualquiera de ellas» y el botón «Limpiar», que desmarca todas.

«Pendientes» se activa y desactiva al pulsarlo. Con algún filtro activo, en el hueco de la derecha SHALL verse
«N entradas» y «Quitar filtros» (en tinta, subrayado). Que aparezcan o desaparezcan MUST NOT desplazar los chips.

#### Scenario: Etiquetas en escritorio
- **WHEN** en el desplegable de «Etiquetas» se marcan las casillas de «Gramática» y «Tiempos verbales»
- **THEN** el listado se actualiza con cada marca, el desplegable sigue abierto y el chip dice «Etiquetas · 2» con
  fondo amarillo claro

#### Scenario: Una sola etiqueta
- **WHEN** solo está marcada «Gramática»
- **THEN** el chip dice «Etiquetas · Gramática»

#### Scenario: Limpiar las etiquetas
- **WHEN** con dos etiquetas marcadas se pulsa «Limpiar» al pie del desplegable
- **THEN** se desmarcan las dos y el chip vuelve a «Etiquetas», blanco

#### Scenario: Selección única
- **WHEN** en «Tipo» se elige «Error»
- **THEN** el desplegable se cierra, el foco vuelve al chip y el chip dice «Tipo · Error»

#### Scenario: Periodo personalizado en escritorio
- **WHEN** en «Periodo» se elige «Personalizado» con «Desde» 1 de octubre y «Hasta» 31 de octubre
- **THEN** el chip dice «Periodo · 1 oct – 31 oct» y el listado muestra solo esos días

#### Scenario: Los chips no se mueven
- **WHEN** se activa «Pendientes» como primer filtro y aparecen «N entradas» y «Quitar filtros»
- **THEN** ningún chip cambia de posición

### Requirement: Valor de cada filtro activo
El valor de un filtro activo SHALL ser, en móvil y en escritorio: el atajo («Esta semana», «Este mes», «Últimos 3
meses») o el rango «1 oct – 31 oct» («Desde 1 oct» o «Hasta 31 oct» si es abierto); «Error» o «Mejora»; la primera
etiqueta elegida en el orden del catálogo, con «Sin etiqueta» detrás de todas, seguida de «+N» si hay más; el nombre de
la clase (su título o «Clase del vie 3 oct») o «Sin clase»; y «Pendientes».

#### Scenario: Varias etiquetas
- **WHEN** están elegidas «Gramática» y «Tiempos verbales»
- **THEN** el valor del filtro es «Gramática +1»

#### Scenario: Solo sin etiqueta
- **WHEN** solo está elegida «Sin etiqueta»
- **THEN** el valor del filtro es «Sin etiqueta» y en escritorio el chip dice «Etiquetas · Sin etiqueta»

#### Scenario: Una etiqueta y sin etiqueta
- **WHEN** están elegidas «Sin etiqueta» y «Gramática»
- **THEN** el valor del filtro es «Gramática +1»

### Requirement: Sin resultados con filtros
Si hay filtros activos y ninguna entrada los cumple, «Registros» SHALL mostrar una tarjeta con un icono de filtro sobre
círculo gris, «Ninguna entrada con estos filtros», «Prueba con otro periodo o quita alguno de los filtros.» y el botón
«Quitar filtros», que quita todos. MUST NOT mostrar el vacío «Aún no hay entradas», que queda para cuando no hay
filtros. Los chips activos y «0 entradas» siguen visibles.

#### Scenario: Sin resultados
- **WHEN** el filtro «Últimos 3 meses» no deja ninguna entrada
- **THEN** se ve «Ninguna entrada con estos filtros» y, al pulsar «Quitar filtros», el listado completo

### Requirement: Filtros recordados mientras la app está abierta
Los filtros aplicados SHALL mantenerse al ir a otra pestaña, a «Pendientes» o al detalle de una entrada y volver a
«Registros». Al recargar la página o abrir la app de nuevo, «Registros» MUST arrancar sin filtros. Si una etiqueta o
una clase del filtro deja de existir, MUST quitarse del filtro.

#### Scenario: Volver a la tabla
- **WHEN** con «Este mes» activo se va a «Clases» y se vuelve a «Registros»
- **THEN** «Este mes» sigue activo y el listado sigue filtrado

#### Scenario: Recargar
- **WHEN** con filtros activos se recarga la página
- **THEN** «Registros» se muestra sin filtros

### Requirement: Listado filtrado y resto de «Registros»
Con filtros activos, el error de carga SHALL ser el de «Registros» («No se han podido cargar tus entradas.» con
«Reintentar») y MUST conservar los filtros; las flechas ‹ › del detalle MUST recorrer solo las entradas filtradas; y la
banda de pendientes del móvil SHALL seguir viéndose, con el número de todas las pendientes, salvo en «Sin resultados».

#### Scenario: Error con filtros
- **WHEN** falla la carga con filtros activos y se pulsa «Reintentar»
- **THEN** se vuelve a pedir el listado con los mismos filtros, que siguen visibles

#### Scenario: Detalle con filtros
- **WHEN** con el filtro «Mejora» se abre el detalle de una entrada y se pulsa ›
- **THEN** se abre la siguiente mejora del listado filtrado

### Requirement: Buscador en móvil
Por debajo de 900 px, al tocar el botón «Buscar» (lupa) del encabezado de «Registros», el encabezado SHALL sustituirse
por una barra de búsqueda con, de izquierda a derecha: el botón «Salir de la búsqueda» (←), el campo de búsqueda con
la etiqueta accesible «Buscar en mis entradas», el texto de ejemplo «Buscar en frases y explicaciones», una lupa y el
botón «Borrar la búsqueda» (✕), y el botón de filtros de #55. El campo SHALL quedar enfocado (con el teclado abierto).
La barra MUST NOT mostrar el título «Registros» ni «Más opciones». Los chips de filtros activos SHALL seguir debajo.

#### Scenario: Abrir la búsqueda
- **WHEN** el usuario toca «Buscar» en «Registros» en el móvil
- **THEN** ve «Salir de la búsqueda», el campo enfocado con «Buscar en frases y explicaciones» y el botón de filtros,
  y deja de ver el título «Registros» y «Más opciones»

#### Scenario: Borrar el texto
- **WHEN** hay texto en el campo y el usuario toca «Borrar la búsqueda»
- **THEN** el campo queda vacío y enfocado, se ve la lista normal y la barra de búsqueda sigue abierta

#### Scenario: Salir de la búsqueda
- **WHEN** el usuario toca «Salir de la búsqueda»
- **THEN** el texto se borra, vuelve el encabezado con «Registros», «Buscar» y «Más opciones», se ve la lista normal y
  el foco vuelve a «Buscar»

### Requirement: Buscador en escritorio
Desde 900 px, el campo de búsqueda SHALL ser el primer elemento de la barra de filtros de «Registros», a la izquierda de
los chips y con su misma altura, con la etiqueta accesible «Buscar en mis entradas», el texto de ejemplo «Buscar frases
y explicaciones», una lupa y, cuando tiene texto, el botón «Borrar la búsqueda». El atajo `/` SHALL indicarse en el
tooltip del campo («Buscar (/)») y MUST NOT dibujarse dentro de él. Pulsar `/` fuera de un campo de texto y sin un
diálogo o menú abierto SHALL enfocar el campo sin escribir la «/».

#### Scenario: Junto a los filtros
- **WHEN** se abre «Registros» a 1280 px
- **THEN** el buscador está en la misma fila que los chips, a su izquierda, y el título «Registros» queda solo en su
  línea

#### Scenario: Atajo para enfocar
- **WHEN** el usuario pulsa `/` en «Registros» sin estar escribiendo en otro campo
- **THEN** el campo de búsqueda queda enfocado, con el texto que tuviera y sin una «/» de más

#### Scenario: Atajo mientras se escribe
- **WHEN** el usuario pulsa `/` dentro de otro campo de texto o con un desplegable de filtros abierto
- **THEN** el campo de búsqueda no se enfoca y la tecla actúa con normalidad

### Requirement: Resultados mientras se escribe
La lista de «Registros» SHALL mostrar solo las entradas que coinciden con el texto escrito, pedidas al servidor
tras 300 ms sin teclear, sin espacios en los extremos y con los espacios seguidos unidos. Con menos de 2 caracteres
SHALL verse la lista normal, sin búsqueda. La búsqueda MUST combinarse con los filtros activos de #55, y los resultados
SHALL mantener el orden por fecha y la agrupación por días. Mientras llegan los resultados de un texto nuevo SHALL
seguir viéndose los anteriores.

#### Scenario: Buscar con un error de escritura
- **WHEN** el usuario escribe «expectd» y hay una entrada «It is expected that the guys will come.» → «The guys are
  expected to come.»
- **THEN** a los 300 ms la lista muestra solo las entradas que devuelve el servidor para «expectd», agrupadas por días

#### Scenario: Pocos caracteres
- **WHEN** el campo tiene «e»
- **THEN** se ve la lista normal, con la banda de pendientes, y no se pide ninguna búsqueda

#### Scenario: Con filtros activos
- **WHEN** hay filtros activos y el usuario busca «expectd»
- **THEN** la petición lleva los filtros y el texto, y el contador de la fila de filtros dice el total de entradas que
  cumplen las dos cosas

#### Scenario: Recordada mientras la app está abierta
- **WHEN** el usuario busca «expectd», abre otra pestaña de la app o el detalle de una entrada y vuelve a «Registros»
- **THEN** el campo sigue con «expectd» y la lista con sus resultados; tras recargar la app, «Registros» arranca sin
  búsqueda

### Requirement: Subrayado de lo que coincide
En cada resultado SHALL subrayarse en gris (2 px, separado 3 px del texto, sin fondo y con el color del texto) cada
tramo que el servidor indica en `highlights`: en la frase original, en la forma correcta (dentro del marcador amarillo
de la corrección si cae en él), en la explicación y en el chip de cada etiqueta que coincide. El subrayado MUST NOT
cambiar el texto ni el marcador amarillo. Una entrada cuyos tramos están vacíos SHALL verse sin subrayado.

#### Scenario: Subrayado en los tres textos
- **WHEN** la búsqueda «expectd» trae la entrada con «expected» en la frase original, la forma correcta y la
  explicación
- **THEN** la palabra «expected» se ve subrayada en gris en los tres sitios, y en la forma correcta dentro del marcador
  amarillo

#### Scenario: Subrayado en una etiqueta
- **WHEN** la búsqueda «prepo» trae una entrada con las etiquetas «Gramática» y «Preposiciones»
- **THEN** en el chip «Preposiciones» se ve subrayado «Prepo» y el chip «Gramática» se ve igual que siempre

#### Scenario: Solo coincide la clase
- **WHEN** la búsqueda «sarah» trae una entrada solo porque su clase se llama «Clase con Sarah»
- **THEN** la entrada se ve sin ningún subrayado

### Requirement: Contador y banda durante la búsqueda
Mientras hay una búsqueda de 2 caracteres o más, en móvil SHALL verse «N entradas» («1 entrada» si es una) encima de
los resultados cuando no hay filtros activos; con filtros activos, el contador de su fila SHALL contar búsqueda y
filtros juntos. En escritorio SHALL contar búsqueda y filtros el contador de la fila de filtros de #55. La banda de
entradas pendientes MUST NOT verse mientras hay búsqueda.

#### Scenario: Contador en móvil sin filtros
- **WHEN** la búsqueda «expectd» devuelve una entrada y no hay filtros activos
- **THEN** encima de los resultados se lee «1 entrada» y no se ve la banda de pendientes

### Requirement: Sin coincidencias
Si la búsqueda no devuelve ninguna entrada, SHALL verse, en lugar de la lista, un aviso con una lupa gris, el título
«Nada coincide con «<texto buscado>»» y «Revisa lo que has escrito o prueba con otra palabra.». Si además hay filtros
activos, SHALL ofrecer el botón «Quitar filtros», que quita los filtros y mantiene la búsqueda. Este aviso SHALL
sustituir a «Ninguna entrada con estos filtros» y a «Aún no hay entradas» mientras hay búsqueda.

#### Scenario: Sin coincidencias y sin filtros
- **WHEN** el usuario busca «phrasal verb» y no hay coincidencias ni filtros activos
- **THEN** ve «Nada coincide con «phrasal verb»» y «Revisa lo que has escrito o prueba con otra palabra.», sin botón

#### Scenario: Sin coincidencias con filtros
- **WHEN** el usuario busca «phrasal verb» con filtros activos y no hay coincidencias
- **THEN** ve además «Quitar filtros»; al tocarlo se quitan los filtros, el campo sigue con «phrasal verb» y la lista
  muestra los resultados de la búsqueda sin filtros

### Requirement: Error al buscar
Si la búsqueda falla, SHALL verse el aviso de error de #52 («No se han podido cargar tus entradas.» con «Reintentar»)
sin perder el texto escrito. «Reintentar» SHALL repetir la misma búsqueda.

#### Scenario: Reintentar sin perder el texto
- **WHEN** la búsqueda «expectd» falla y el usuario toca «Reintentar»
- **THEN** el campo sigue con «expectd» y se vuelve a pedir la misma búsqueda

### Requirement: El detalle recorre los resultados
Las flechas anterior y siguiente del detalle (#61) abierto desde una búsqueda SHALL recorrer solo las entradas de los
resultados visibles.

#### Scenario: Flechas con búsqueda
- **WHEN** la búsqueda devuelve tres entradas y el usuario abre el detalle de la segunda
- **THEN** «anterior» y «siguiente» llevan a la primera y a la tercera de los resultados

### Requirement: Cambiar de filtro sin vaciar el listado
Al cambiar un filtro, en móvil o en escritorio, mientras llega el resultado nuevo la SPA SHALL seguir mostrando el
listado anterior atenuado, con una barra fina de progreso sobre él, y MUST NOT sustituirlo por esqueletos. Mientras
tanto, el contador de entradas SHALL decir «Filtrando…» y MUST NOT mostrar el total anterior. Los esqueletos SHALL
quedar solo para la primera carga, cuando aún no hay ninguna entrada que mostrar. Si el filtro nuevo falla, SHALL verse
el aviso de error de «Registros» como en la primera carga.

#### Scenario: Elegir una etiqueta en escritorio
- **WHEN** «Registros» muestra 7 entradas y se marca la etiqueta «Gramática»
- **THEN** mientras responde el servidor se ven las 7 entradas atenuadas con la barra de progreso y el contador dice
  «Filtrando…»
- **AND** al llegar la respuesta se ven las 3 entradas de «Gramática» sin atenuar y el contador dice «3 entradas»

#### Scenario: Primera carga
- **WHEN** se abre «Registros» y aún no ha llegado ninguna entrada
- **THEN** se ven los esqueletos, como hasta ahora

### Requirement: Columnas estables en la tabla de «Registros»
Desde 900 px, las columnas «Fecha», «Tipo», «Etiquetas» y la de acciones de la tabla de «Registros» SHALL tener un
ancho fijo, y «Lo que dije» y «Cómo se dice» SHALL repartirse el resto. El ancho de las columnas MUST NOT cambiar entre
el esqueleto y los datos, al filtrar o al cargar la tanda siguiente.

#### Scenario: Del esqueleto a los datos
- **WHEN** la tabla pasa de las filas esqueleto a las entradas
- **THEN** las cabeceras «Fecha», «Tipo», «Lo que dije», «Cómo se dice» y «Etiquetas» no cambian de posición

#### Scenario: Filtrar
- **WHEN** se aplica un filtro que deja solo entradas con frases cortas
- **THEN** las columnas mantienen el mismo ancho que antes de filtrar

### Requirement: Formulario con alto máximo
La hoja «Nueva entrada» del móvil y el diálogo de escritorio SHALL tener un alto máximo: la hoja, el de la pantalla
menos 48 px, y el diálogo, el de la ventana menos sus márgenes. Cuando el contenido no cabe, SHALL desplazarse por
dentro, con la cabecera arriba y el pie («Guardar» en la hoja; «Cancelar» y «Guardar» en el diálogo) siempre a la
vista.

#### Scenario: Frases largas con explicación y etiquetas en el móvil
- **WHEN** a 390 × 844 px se escriben dos frases de cuatro líneas y se despliegan la explicación y las etiquetas
- **THEN** el contenido de la hoja se desplaza y «Guardar» sigue visible al pie

### Requirement: Recargar el listado
En «Registros» y «Pendientes», la SPA SHALL permitir volver a pedir el listado sin recargar la página.

- **Escritorio (desde 900 px).** SHALL haber un botón de icono redondo de 40 px con el nombre accesible «Recargar»:
  - en «Registros», al final de la barra de filtros, a la derecha;
  - en «Pendientes», a la derecha del título.
- **Por debajo de 900 px.** No SHALL haber botón: tirar hacia abajo desde arriba del todo de la lista, más de 64 px, y soltar SHALL recargar. Si se suelta antes, la lista SHALL volver a su sitio sin recargar. El gesto MUST NOT activar la recarga nativa del navegador.

Mientras recarga:
- el listado SHALL quedarse como está, sin esqueletos;
- se SHALL conservar los filtros, la búsqueda y las páginas ya cargadas;
- el icono SHALL girar durante al menos 500 ms;
- el botón SHALL tener `aria-busy="true"` y el tooltip «Recargando…».

Con movimiento reducido, el icono MUST NOT girar.

#### Scenario: Recargar «Registros» en escritorio
- **WHEN** en «Registros» con el filtro «Mejora» activo se pulsa «Recargar»
- **THEN** se vuelve a pedir el listado con el filtro «Mejora»
- **AND** las filas siguen a la vista y no aparecen esqueletos
- **AND** cuando llega la respuesta se ven las entradas nuevas

#### Scenario: Icono girando
- **WHEN** se pulsa «Recargar» y la respuesta tarda 2 s
- **THEN** el botón tiene `aria-busy="true"` hasta que llega

#### Scenario: Tirar hacia abajo en el móvil
- **WHEN** a 390 px, con «Registros» arriba del todo, se arrastra el dedo 160 px hacia abajo y se suelta
- **THEN** se vuelve a pedir el listado

#### Scenario: Soltar antes de tiempo
- **WHEN** a 390 px se arrastra el dedo 40 px hacia abajo y se suelta
- **THEN** no se vuelve a pedir el listado

#### Scenario: Con la lista desplazada
- **WHEN** a 390 px, con la lista desplazada hacia abajo, se arrastra el dedo hacia abajo
- **THEN** la lista se desplaza hacia arriba como siempre y no se recarga

#### Scenario: Recargar «Pendientes»
- **WHEN** en «Pendientes» de escritorio se pulsa «Recargar»
- **THEN** se vuelven a pedir las entradas pendientes

### Requirement: Cambios de etiquetas a la vista
Tras renombrar, eliminar, crear o recuperar una etiqueta, la SPA SHALL volver a pedir las etiquetas y las consultas que
muestran entradas o etiquetas (listado, detalle, pendientes, clases y su resumen), para que el cambio se vea sin
recargar. Una etiqueta eliminada SHALL seguir viéndose igual que las demás en las entradas que la tienen (tarjetas,
tabla y detalle), MUST NOT ofrecerse en los filtros y, si estaba en el filtro activo, MUST quitarse de él.

#### Scenario: Renombrar y volver a «Registros»
- **WHEN** se renombra «Artículos» a «Articles» y se vuelve a «Registros»
- **THEN** las entradas que la tenían muestran el chip «Articles»

#### Scenario: Eliminar una etiqueta del filtro activo
- **WHEN** con el filtro «Etiquetas · Artículos» activo se elimina «Artículos» y se vuelve a «Registros»
- **THEN** el filtro por «Artículos» ya no está activo y «Artículos» no aparece entre las opciones del filtro

#### Scenario: La entrada la conserva
- **WHEN** se elimina «Artículos» y se abre el detalle de una entrada que la tenía
- **THEN** el detalle sigue mostrando el chip «Artículos»

### Requirement: «Sin etiqueta» en el filtro de etiquetas
El filtro de etiquetas SHALL ofrecer «Sin etiqueta» detrás de las etiquetas del catálogo: en el panel del móvil, como
un chip conmutable más de la sección «Etiquetas»; en el desplegable de escritorio, como una casilla más, que «Limpiar»
también desmarca. Cuenta como una etiqueta elegida más en el número del chip de escritorio («Etiquetas · 2») y en «Ver
N entradas». «Sin etiqueta» MUST NOT quitarse del filtro al recargar el catálogo de etiquetas.

#### Scenario: Elegir «Sin etiqueta» en el móvil
- **WHEN** en el panel de filtros se marca el chip «Sin etiqueta» y el pie dice «Ver 4 entradas»
- **THEN** al pulsarlo el listado muestra las 4 entradas sin etiquetas y el chip activo dice «Sin etiqueta»

#### Scenario: Elegir «Sin etiqueta» en escritorio
- **WHEN** en el desplegable de «Etiquetas» se marcan «Gramática» y «Sin etiqueta»
- **THEN** el chip dice «Etiquetas · 2» y el listado muestra las entradas con «Gramática» y las que no tienen etiquetas

### Requirement: Volver desde el detalle a donde se abrió
Cuando el detalle de una entrada se abre desde el resultado de un repaso, desde «Tests» o desde una de sus listas de entradas,
cerrarlo (✕, `Esc`, deslizando la hoja o tocando el velo) o volver atrás SHALL volver ahí: al resultado, con los grupos que
estaban desplegados; a la lista, con las entradas que ya estaban cargadas. Pasar a la entrada anterior o
siguiente MUST NOT cambiar a dónde se vuelve. Abierto desde cualquier otro sitio, cerrarlo SHALL seguir dejando
«Registros». Eliminar la entrada desde el detalle SHALL seguir dejando «Registros», con «Entrada eliminada · Deshacer».

#### Scenario: Cerrar y volver al resultado
- **WHEN** desde el resultado, con «Falladas» desplegado, se abre una pregunta y se cierra el detalle con ✕
- **THEN** se ve el resultado con «Falladas» desplegado y la URL es `/tests/repaso/<id>/resultado`

#### Scenario: Cerrar y volver a la lista
- **WHEN** desde `/tests/se-resisten` se abre una entrada y se cierra el detalle con ✕
- **THEN** se ve la lista y la URL es `/tests/se-resisten`

#### Scenario: Abierto desde Tests
- **WHEN** en Tests se abre una entrada de «Se te resisten» y se pulsa `Esc`
- **THEN** se vuelve a Tests

#### Scenario: Tras pasar a otra entrada
- **WHEN** se abre una entrada desde el resultado, se pasa a la siguiente y se pulsa `Esc`
- **THEN** se vuelve al resultado

#### Scenario: Abierto desde Registros
- **WHEN** se abre una entrada desde «Registros» y se cierra
- **THEN** la URL queda en `/`

## Decisions

### Sheets with a footer keep the header and footer fixed and scroll only the body; the entry form submits from the footer with the form attribute

**Status:** Approved
**Date:** 2026-12-01
**ID:** 722b74f9

Issue #66 asks for a maximum height on the new-entry sheet and dialog with «Guardar» always visible. The Sheet already had a footer slot, so a footer now turns the dialog into header / scrolling body / fixed footer; the save button lives in that footer outside the <form> and targets it with form={id}. Phrase fields become one-row textareas with field-sizing: content and a useAutoGrow fallback for browsers without it (Safari on iOS 18).

**Consequences:** Every Sheet with a footer (also the filters sheet) keeps its header in view. EntryForm no longer renders its own save buttons: NewEntrySheet passes EntryFormFooter to the Sheet footer.

### Start a class on save through an injected prepareClass hook and drop per-tag colors from the SPA

**Status:** Approved
**Date:** 2026-12-01
**ID:** 8755a518

Spec 68-rasgos-plantilla (approved in reinalx/spa-lessoner#68). «Empezar una clase ahora» must only start a class when the entry is saved, never when the option is picked or the sheet is cancelled. The draft stores a NEW_CLASS sentinel in classSessionId; useEntryCapture accepts an optional prepareClass(draft) that the app injects from class-sessions (POST /api/class-sessions, then the draft switches to the running class with an empty classSessionId so the server assigns it). This keeps the entries feature free of class-sessions internals, as ClassFieldSlot already does. Tags become neutral chips: tagColor/TAG_COLORS are removed and the API color field is ignored by the SPA, because the approved design (mic-lessoner#127) keeps color only for error, improvement, pending and the correction marker.

**Consequences:** Two requests on save when a class is started (class, then entry); if the entry fails the retry reuses the started class. The tag color stays in the API/backend but is unused by the SPA; TopTags bars become neutral. Chip no longer accepts a tagColor prop.
