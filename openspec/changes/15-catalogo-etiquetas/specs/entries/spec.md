## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Tarjeta de entrada
La SPA SHALL mostrar una entrada en móvil con la tarjeta del sistema base: arriba, el distintivo del tipo («Error» en
naranja o «Mejora» en azul), «Pendiente» si le faltan datos y la hora (`HH:MM`, hora local de `occurredAt`); después,
lo que se dijo, tachado y en naranja si es un error o en gris si es una mejora; la forma correcta, con el fragmento
que cambia resaltado con el marcador amarillo; la explicación, si la tiene, y al pie sus etiquetas, cada una como un
chip con su color. Mientras las entradas no tengan tipo, toda entrada SHALL mostrarse como «Error».

#### Scenario: Error con fragmento corregido
- **WHEN** se muestra la entrada «She explained me the problem.» → «She explained the problem to me.», sin explicación,
  apuntada a las 18:35
- **THEN** la tarjeta muestra «Error», «Pendiente» y «18:35»
- **AND** «She explained me the problem.» se ve tachada y en «She explained the problem to me.» se resalta «the
  problem to me»

#### Scenario: Corrección de una palabra
- **WHEN** se muestra «The bridge was build in 1990.» → «The bridge was built in 1990.»
- **THEN** solo «built» va resaltada

#### Scenario: Con explicación y etiquetas
- **WHEN** la entrada tiene la explicación «Age goes with the verb to be» y la etiqueta Gramática
- **THEN** la tarjeta muestra la explicación bajo la forma correcta, el chip «Gramática» al pie y no lleva «Pendiente»

### Requirement: Tabla de entradas
La SPA SHALL mostrar entradas en escritorio en una tabla con las columnas «Hora», «Tipo», «Lo que dije» (tachado si es
un error), «Cómo se dice» y «Etiquetas», que muestra un chip con su color por cada etiqueta de la entrada y, si está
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
y borrador), con «Lo que dije» y «Cómo se dice» uno junto al otro, «Añadir explicación y etiquetas», que despliega la
explicación y el selector de etiquetas, «Guardar» con la indicación de la tecla Enter y una pista que pone la pantalla
que lo usa. Su borrador sin guardar SHALL guardarse aparte del de la hoja, para que lo escrito en uno no aparezca en el
otro.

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
