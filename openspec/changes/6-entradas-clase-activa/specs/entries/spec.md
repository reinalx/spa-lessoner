## ADDED Requirements

### Requirement: Nueva entrada con una clase en curso
Mientras haya una clase en curso, el formulario «Nueva entrada» de la hoja (o del diálogo de escritorio) SHALL
mostrar arriba, desde cualquier pantalla, el campo «Clase» fijo: el nombre de la clase en curso, el distintivo «En
curso» y un candado con la etiqueta accesible «No se puede cambiar mientras la clase esté en curso», sin opción de
cambiarla, y debajo el texto «Mientras la clase esté en curso, lo que apuntes se guarda en ella.». La SPA MUST NOT
enviar la clase en la petición: la asigna el servidor. Si el servidor devuelve la entrada asociada a una clase, el
aviso de guardado SHALL ser «Guardada en la clase. Ya puedes apuntar la siguiente.»; si la devuelve sin clase, el de
siempre, «Guardada. Ya puedes apuntar la siguiente.». Sin clase en curso, el formulario no muestra el campo «Clase».

#### Scenario: Hoja con clase en curso
- **WHEN** hay en curso «Clase con Sarah» y en «Registros» se pulsa «Añadir»
- **THEN** la hoja «Nueva entrada» muestra «Clase», «Clase con Sarah», «En curso» y el candado, sin «Cambiar»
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
naranja o «Mejora» en azul), «Pendiente» si le faltan datos y la hora (`HH:MM`, hora local de `occurredAt`); después,
lo que se dijo, tachado y en naranja si es un error o en gris si es una mejora; la forma correcta, con el fragmento
que cambia resaltado con el marcador amarillo, y la explicación, si la tiene. Mientras las entradas no tengan tipo,
toda entrada SHALL mostrarse como «Error».

#### Scenario: Error con fragmento corregido
- **WHEN** se muestra la entrada «She explained me the problem.» → «She explained the problem to me.», sin explicación,
  apuntada a las 18:35
- **THEN** la tarjeta muestra «Error», «Pendiente» y «18:35»
- **AND** «She explained me the problem.» se ve tachada y en «She explained the problem to me.» se resalta «the
  problem to me»

#### Scenario: Corrección de una palabra
- **WHEN** se muestra «The bridge was build in 1990.» → «The bridge was built in 1990.»
- **THEN** solo «built» va resaltada

#### Scenario: Con explicación
- **WHEN** la entrada tiene la explicación «Age goes with the verb to be»
- **THEN** la tarjeta la muestra bajo la forma correcta y no lleva «Pendiente»

### Requirement: Tabla de entradas
La SPA SHALL mostrar entradas en escritorio en una tabla con las columnas «Hora», «Tipo», «Lo que dije» (tachado si es
un error), «Cómo se dice» y «Etiquetas», que de momento solo muestra «Pendiente» cuando toca. Si no cabe, la tabla SHALL
desplazarse en horizontal dentro de su caja, sin desplazar la página.

#### Scenario: Fila de una entrada
- **WHEN** se muestra en la tabla la entrada «I have 30 years.» → «I am 30 years old.», sin explicación, de las 18:06
- **THEN** su fila tiene «18:06», «Error», «I have 30 years.» tachada, «I am 30 years old.» y «Pendiente»

### Requirement: Formulario fijo de entrada
La SPA SHALL ofrecer, para pantallas de escritorio que lo necesiten, un formulario de entrada fijo en la página con el
mismo comportamiento que la hoja «Nueva entrada» (campos, teclado, validación, envío, reintento sin duplicar y
borrador), con «Lo que dije» y «Cómo se dice» uno junto al otro, «Añadir explicación», «Guardar» con la indicación de
la tecla Enter y una pista que pone la pantalla que lo usa. Su borrador sin guardar SHALL guardarse aparte del de la
hoja, para que lo escrito en uno no aparezca en el otro.

#### Scenario: Teclado
- **WHEN** en el formulario fijo se pulsa Enter en «Lo que dije» y después en «Cómo se dice»
- **THEN** el foco pasa a «Cómo se dice» y después se envía `POST /api/entries`

#### Scenario: Borrador separado
- **WHEN** falla el guardado en el formulario fijo y se abre la hoja «Nueva entrada»
- **THEN** la hoja no muestra lo escrito en el formulario fijo
- **AND** al recargar la pantalla, el formulario fijo lo recupera
