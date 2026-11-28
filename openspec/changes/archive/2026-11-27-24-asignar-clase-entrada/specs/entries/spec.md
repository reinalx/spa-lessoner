## ADDED Requirements

### Requirement: Campo «Clase» al registrar sin clase en curso
Sin una clase en curso, el formulario «Nueva entrada» SHALL mostrar arriba el campo «Clase» con «Sin clase» y el
botón «Cambiar». Al guardar con «Sin clase», la SPA SHALL enviar `POST /api/entries` sin `classSession`. Al guardar
con una clase elegida, SHALL enviar `classSession: { id }` con el `id` de esa clase. La clase elegida SHALL mantenerse
tras guardar mientras la hoja siga abierta, y SHALL volver a «Sin clase» al cerrarla.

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
