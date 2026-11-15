## ADDED Requirements

### Requirement: Abrir la edición de una entrada
Cada entrada de la lista de la clase en curso SHALL ofrecer el acceso «Editar entrada», y las pendientes SHALL ofrecer
además «Completar». Los dos SHALL abrir el formulario «Editar entrada» con los valores actuales de la entrada, en una
hoja inferior en móvil o en un diálogo centrado desde 900 px, sin cambiar de ruta. Con «Editar entrada», el foco SHALL
ir a «Lo que dije»; con «Completar», la explicación SHALL estar desplegada y recibir el foco.

#### Scenario: Editar en móvil
- **WHEN** en la clase en curso a 390 px se pulsa «Editar entrada» en una entrada
- **THEN** se abre la hoja «Editar entrada» con su «Lo que dije», su «Cómo se dice» y su explicación
- **AND** la ruta no cambia

#### Scenario: Completar una pendiente
- **WHEN** se pulsa «Completar» en una entrada pendiente
- **THEN** se abre «Editar entrada» con el campo «Explicación» visible y con el foco

#### Scenario: Editar en escritorio
- **WHEN** en escritorio se pulsa «Editar entrada» en una fila
- **THEN** se abre el diálogo «Editar entrada» con los valores de esa entrada

### Requirement: Formulario de edición
El formulario «Editar entrada» SHALL tener los mismos campos y el mismo comportamiento de teclado que «Nueva entrada»:
«Lo que dije» y «Cómo se dice», obligatorias, en inglés y sin corrección automática, y «Explicación», opcional. La
explicación SHALL verse desplegada si la entrada tiene una; si no, SHALL quedar tras «Añadir explicación», salvo al
abrir con «Completar». El formulario MUST NOT ofrecer ningún campo para cambiar la fecha de la entrada. Mientras a la
entrada le falte la explicación, el formulario SHALL indicarlo con «Pendiente: falta la explicación».

#### Scenario: Entrada con explicación
- **WHEN** se abre «Editar entrada» de una entrada con explicación
- **THEN** se ven «Lo que dije», «Cómo se dice» y «Explicación» con sus valores, «Cancelar» y «Guardar cambios»
- **AND** no hay ningún campo de fecha

#### Scenario: Entrada pendiente
- **WHEN** se abre «Editar entrada» de una entrada sin explicación
- **THEN** se ve «Pendiente: falta la explicación» y la acción «Añadir explicación»

#### Scenario: Se escribe la explicación que faltaba
- **WHEN** en una entrada pendiente se escribe una explicación
- **THEN** deja de verse «Pendiente: falta la explicación»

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
