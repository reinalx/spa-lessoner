## Purpose

Registrar entradas desde la SPA de Lessoner en segundos, sobre todo desde el móvil durante la clase: lo que se dijo mal
y cómo se dice bien, con una explicación opcional, sin perder lo escrito si falla el guardado y sin duplicar la entrada
al reintentar.

## ADDED Requirements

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
El formulario SHALL tener «Lo que dije» y «Cómo se dice», obligatorias, y «Explicación», opcional. La explicación SHALL
empezar plegada tras la acción «Añadir explicación», que la despliega y lleva el foco a ella. Los campos de las frases
SHALL indicar que el texto está en inglés y MUST NOT corregir ni completar automáticamente lo escrito.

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

### Requirement: Guardar desde el teclado
Intro (o la tecla de acción del teclado del móvil) en «Lo que dije» SHALL llevar el foco a «Cómo se dice», e Intro en
«Cómo se dice» SHALL guardar la entrada, sin cerrar el teclado ni desplazarse. El botón «Guardar» SHALL hacer lo mismo.

#### Scenario: Pasar a la forma correcta
- **WHEN** se escribe en «Lo que dije» y se pulsa Intro
- **THEN** el foco pasa a «Cómo se dice» y no se envía nada

#### Scenario: Guardar con Intro
- **WHEN** con las dos frases escritas se pulsa Intro en «Cómo se dice»
- **THEN** se envía `POST /api/entries`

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
conservando también el borrador.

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
