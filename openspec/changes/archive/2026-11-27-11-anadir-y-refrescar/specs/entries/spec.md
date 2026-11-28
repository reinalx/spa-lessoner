## ADDED Requirements

### Requirement: Acceso para añadir en todas las pantallas privadas
Toda pantalla privada de la SPA SHALL mostrar el acceso para registrar una entrada: el botón flotante «Añadir» sobre la
navegación inferior en móvil y «Nueva entrada» al principio del menú lateral en escritorio. Esto incluye las secciones
principales (Registros, Clases, Métricas y Etiquetas) y las pantallas que se abren desde ellas, como la clase en curso o
un detalle. La pantalla de acceso MUST NOT mostrarlo. En móvil, el botón flotante MUST NOT tapar el final del
contenido: al desplazarse hasta abajo, el último elemento SHALL quedar por encima del botón.

#### Scenario: Secciones principales
- **WHEN** con la sesión iniciada se abre `/`, `/clases`, `/metricas` o `/etiquetas`
- **THEN** se ve el acceso «Nueva entrada»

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
la tecla se mantiene pulsada. En escritorio, «Nueva entrada» SHALL mostrar la tecla «N», y el atajo SHALL anunciarse a
los lectores de pantalla sin cambiar el nombre accesible del botón.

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
- **THEN** su nombre accesible es «Nueva entrada», anuncia el atajo N y en escritorio se ve la tecla «N»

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
