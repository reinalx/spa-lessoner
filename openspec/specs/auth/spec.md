# auth Specification

## Purpose
Que en la SPA de Lessoner solo se vea contenido con una sesión iniciada. Cubre la comprobación de la sesión al abrir
la app, la pantalla de acceso, la protección de las rutas privadas, la sesión que termina mientras se usa la app y el
cierre de sesión, sobre el contrato `auth` del backend.

## Requirements

### Requirement: Comprobación de la sesión al abrir la app
La SPA SHALL consultar `GET /api/auth/me` al abrir cualquier ruta, antes de mostrar su contenido. Mientras espera,
SHALL mostrar la pantalla de arranque. Si la respuesta es `204`, SHALL mostrar la ruta privada pedida sin pedir
credenciales. Si el dispositivo no tiene conexión, SHALL avisar en la pantalla de arranque y continuar sola al volver
la conexión. Si falla por un error del servidor, SHALL mostrar un error con la acción «Reintentar».

#### Scenario: Sesión vigente
- **WHEN** se abre `/clases` y `GET /api/auth/me` responde `204`
- **THEN** se muestra la sección Clases dentro del layout, sin pasar por el acceso

#### Scenario: Comprobando la sesión
- **WHEN** se abre una ruta privada y `GET /api/auth/me` aún no ha respondido
- **THEN** se muestra la pantalla de arranque y ningún contenido privado

#### Scenario: Sin conexión al abrir la app
- **WHEN** se abre la app sin conexión
- **THEN** la pantalla de arranque muestra «No hay conexión. Comprueba tu red y vuelve a intentarlo.»
- **AND** al volver la conexión se comprueba la sesión sin que haya que hacer nada

#### Scenario: No se puede comprobar la sesión
- **WHEN** `GET /api/auth/me` falla con un `5xx` después de los reintentos
- **THEN** se muestra «No se ha podido comprobar tu sesión.» con el botón «Reintentar»
- **AND** al pulsarlo se vuelve a consultar `GET /api/auth/me`

### Requirement: Pantalla de arranque animada
La pantalla de arranque SHALL mostrar el icono de la app y la marca «Lessoner.» con la animación de entrada del
diseño: el icono aparece, las letras suben una a una y el marcador sube desde la base del punto. La pantalla de arranque
SHALL aparecer solo si la comprobación de la sesión tarda más de 300 ms; mientras tanto, SHALL verse el fondo de la app
sin nada encima. Una vez aparece, SHALL mantenerse al menos 600 ms, para que no parpadee, y SHALL seguir mientras la
comprobación no haya respondido, pero MUST NOT esperar a que la animación termine. El indicador de carga SHALL aparecer
solo si la comprobación dura más de 1,3 segundos. Una sesión ya conocida MUST NOT volver a mostrar la pantalla de
arranque. Con la preferencia de movimiento reducido, MUST NOT haber ninguna animación.

#### Scenario: Comprobación muy rápida
- **WHEN** `GET /api/auth/me` responde en 150 ms
- **THEN** no llega a verse la pantalla de arranque y se pasa directamente a la pantalla que corresponda

#### Scenario: Comprobación rápida
- **WHEN** `GET /api/auth/me` responde a los 500 ms
- **THEN** la pantalla de arranque aparece a los 300 ms y se pasa a la pantalla que corresponda a los 900 ms, sin
  esperar a que termine la animación
- **AND** no llega a mostrarse el indicador de carga

#### Scenario: Comprobación lenta
- **WHEN** `GET /api/auth/me` tarda más de 1,3 segundos
- **THEN** aparece el indicador de carga bajo la marca
- **AND** se pasa a la pantalla que corresponda en cuanto llega la respuesta

#### Scenario: Sesión ya conocida
- **WHEN** la sesión ya está comprobada y se navega de `/acceso` a la app
- **THEN** no se vuelve a mostrar la pantalla de arranque

#### Scenario: Movimiento reducido
- **WHEN** el sistema tiene activada la preferencia de reducir el movimiento y la comprobación tarda 500 ms
- **THEN** el icono y la marca aparecen completos desde el principio y el indicador de carga no gira

### Requirement: Rutas privadas sin sesión
La SPA SHALL llevar a `/acceso`, sustituyendo la entrada del historial, cualquier ruta distinta de `/acceso` cuando
`GET /api/auth/me` responde `401`. Si el código es `SESSION_EXPIRED`, el acceso SHALL mostrar el aviso de sesión
caducada.

#### Scenario: Sin sesión
- **WHEN** se abre `/metricas` y `GET /api/auth/me` responde `401` con `code` `UNAUTHENTICATED`
- **THEN** se muestra la pantalla de acceso en `/acceso`, sin aviso
- **AND** al volver atrás en el historial no se regresa a `/metricas`

#### Scenario: Sesión caducada o cerrada por una rotación de la contraseña
- **WHEN** se abre la app y `GET /api/auth/me` responde `401` con `code` `SESSION_EXPIRED`
- **THEN** se muestra la pantalla de acceso con el aviso «Tu sesión ha caducado. Vuelve a entrar para seguir.»

### Requirement: Acceso con credenciales
La pantalla `/acceso` SHALL pedir usuario y contraseña y enviarlos a `POST /api/auth/login`. Si falta alguno, SHALL
avisar en el propio campo sin llamar a la API y llevar el foco al primero vacío. Mientras espera, SHALL mostrar
«Entrando…» con un indicador en el botón y no admitir otro envío. Si la respuesta es `204`, SHALL llevar a la pantalla
principal (`/`, Registros). Si ya hay sesión, `/acceso` SHALL llevar directamente a `/`.

#### Scenario: Credenciales correctas
- **WHEN** se envían usuario y contraseña y `POST /api/auth/login` responde `204`
- **THEN** se muestra la sección Registros en `/`

#### Scenario: Campos vacíos
- **WHEN** se pulsa «Entrar» con el usuario o la contraseña vacíos
- **THEN** el campo vacío se marca como inválido y muestra «Escribe tu usuario» o «Escribe tu contraseña»
- **AND** no se llama a `POST /api/auth/login`

#### Scenario: Enviando
- **WHEN** `POST /api/auth/login` aún no ha respondido
- **THEN** el botón muestra «Entrando…» con un indicador y no admite otro envío

#### Scenario: Ya hay sesión
- **WHEN** se abre `/acceso` y `GET /api/auth/me` responde `204`
- **THEN** se muestra la sección Registros en `/`

### Requirement: Mostrar la contraseña
El campo de contraseña SHALL tener un botón «Mostrar contraseña» que alterna entre ocultarla y mostrarla, e indica
su estado a los lectores de pantalla.

#### Scenario: Mostrar y ocultar
- **WHEN** se pulsa «Mostrar contraseña»
- **THEN** la contraseña se ve en claro y el botón queda pulsado (`aria-pressed="true"`)
- **AND** al pulsarlo otra vez la contraseña vuelve a ocultarse

### Requirement: Mensaje genérico ante credenciales incorrectas
Si `POST /api/auth/login` responde `401` con `code` `INVALID_CREDENTIALS`, la SPA SHALL mostrar siempre el mismo
aviso, «Usuario o contraseña incorrectos.», sin señalar ningún campo concreto. SHALL conservar el usuario, vaciar la
contraseña y llevar el foco a ella.

#### Scenario: Credenciales incorrectas
- **WHEN** `POST /api/auth/login` responde `401` con `code` `INVALID_CREDENTIALS`
- **THEN** se muestra «Usuario o contraseña incorrectos.» y se anuncia a los lectores de pantalla
- **AND** ningún campo se marca como inválido, el usuario se conserva y la contraseña queda vacía y con el foco

### Requirement: Acceso bloqueado con cuenta atrás
Si `POST /api/auth/login` responde `429` con `code` `LOGIN_LOCKED`, la SPA SHALL mostrar «Acceso bloqueado 15
minutos» y «Has fallado 5 veces seguidas. Podrás volver a intentarlo en m:ss.», con una cuenta atrás que parte de
`details.retryAfterSeconds` y se actualiza cada segundo. Mientras dure, SHALL impedir el envío. Al llegar a cero,
SHALL retirar el aviso y volver a permitir el envío. Los lectores de pantalla SHALL recibir el aviso una sola vez, con
los minutos que faltan redondeados hacia arriba, y no cada segundo.

#### Scenario: Bloqueo recién activado
- **WHEN** `POST /api/auth/login` responde `429` con `details.retryAfterSeconds` igual a `900`
- **THEN** se muestra «Acceso bloqueado 15 minutos» con la cuenta atrás en «15:00»
- **AND** el botón «Entrar» está deshabilitado y la tecla Intro no envía el formulario

#### Scenario: La cuenta atrás avanza
- **WHEN** han pasado 28 segundos desde que `POST /api/auth/login` respondió `429` con `retryAfterSeconds` igual a `900`
- **THEN** la cuenta atrás muestra «14:32»

#### Scenario: Fin del bloqueo
- **WHEN** la cuenta atrás llega a cero
- **THEN** el aviso desaparece y el botón «Entrar» vuelve a estar habilitado

### Requirement: Fallo al acceder sin conexión u otro error
Si `POST /api/auth/login` falla por red, la SPA SHALL mostrar «No hay conexión. Comprueba tu red y vuelve a
intentarlo.». Si responde con cualquier otro error (`400`, `403`, `5xx`), SHALL mostrar «No se ha podido entrar.
Inténtalo de nuevo.». En los dos casos SHALL conservar el usuario y la contraseña escritos.

#### Scenario: Sin conexión
- **WHEN** `POST /api/auth/login` falla por red
- **THEN** se muestra «No hay conexión. Comprueba tu red y vuelve a intentarlo.»
- **AND** el usuario y la contraseña siguen escritos

#### Scenario: Error del servidor
- **WHEN** `POST /api/auth/login` responde `500`
- **THEN** se muestra «No se ha podido entrar. Inténtalo de nuevo.» y se conserva lo escrito

### Requirement: Cerrar sesión desde cualquier pantalla
Cada pantalla privada SHALL ofrecer «Cerrar sesión», sin pedir confirmación: en móvil, dentro del menú «Más opciones»
de la barra superior, debajo de «Ajustes» y de un separador, con la aclaración «Solo en este dispositivo»; en
escritorio, al pie del menú lateral, debajo de «Ajustes». En el móvil, las subpantallas a pantalla completa que se
abren desde otra (como Pendientes, Ajustes y sus apartados) no tienen ese menú: se cierra la sesión tras volver. Al
usarla, la SPA SHALL llamar a `POST /api/auth/logout`. Cuando responde `204`, SHALL descartar todos los datos del
servidor en caché y mostrar `/acceso` con el aviso «Has cerrado sesión en este dispositivo.». Si falla, SHALL avisar con
«No se ha podido cerrar la sesión. Comprueba tu conexión e inténtalo de nuevo.» y seguir en la pantalla actual.

#### Scenario: Cerrar sesión en móvil
- **WHEN** en `/metricas` a 390 px se pulsa «Más opciones», después «Cerrar sesión», y `POST /api/auth/logout`
  responde `204`
- **THEN** se muestra la pantalla de acceso en `/acceso` con «Has cerrado sesión en este dispositivo.»
- **AND** al volver atrás en el historial no se ve contenido privado

#### Scenario: Cerrar sesión en escritorio
- **WHEN** en escritorio se pulsa «Cerrar sesión» al pie del menú lateral y `POST /api/auth/logout` responde `204`
- **THEN** se muestra la pantalla de acceso con «Has cerrado sesión en este dispositivo.»

#### Scenario: Fallo al cerrar sesión
- **WHEN** `POST /api/auth/logout` falla
- **THEN** se muestra el aviso «No se ha podido cerrar la sesión. Comprueba tu conexión e inténtalo de nuevo.» y se
  sigue en la pantalla actual

### Requirement: Menú «Más opciones» accesible
El menú «Más opciones» SHALL abrirse con un botón que indica que despliega un menú y si está abierto. Al abrirse, el
foco SHALL ir a su primer elemento, «Ajustes». Las flechas SHALL mover el foco entre «Ajustes» y «Cerrar sesión», sin
pararse en el separador. La tecla Escape SHALL cerrarlo y devolver el foco al botón, y un toque fuera del menú SHALL
cerrarlo.

#### Scenario: Abrir y cerrar con el teclado
- **WHEN** se activa «Más opciones», se pulsa la flecha abajo y después Escape
- **THEN** el menú se abre con el foco en «Ajustes», la flecha lo lleva a «Cerrar sesión», y con Escape se cierra y el
  foco vuelve a «Más opciones»

#### Scenario: Cerrar tocando fuera
- **WHEN** con el menú abierto se toca fuera de él
- **THEN** el menú se cierra sin cerrar la sesión

### Requirement: Sesión terminada durante el uso
Si cualquier petición a la API responde `401` con `code` `UNAUTHENTICATED` o `SESSION_EXPIRED`, la SPA SHALL dar la
sesión por terminada, descartar los datos del servidor en caché y mostrar `/acceso` con el aviso «Tu sesión ha
caducado. Vuelve a entrar para seguir.». El `401` con `code` `INVALID_CREDENTIALS` del acceso MUST NOT activar este
comportamiento.

#### Scenario: La sesión termina con la app abierta
- **WHEN** con la app abierta en `/clases`, una petición a la API responde `401` con `code` `SESSION_EXPIRED`
- **THEN** se muestra la pantalla de acceso en `/acceso` con «Tu sesión ha caducado. Vuelve a entrar para seguir.»

#### Scenario: Credenciales incorrectas no terminan nada
- **WHEN** `POST /api/auth/login` responde `401` con `code` `INVALID_CREDENTIALS`
- **THEN** se sigue en el acceso con el aviso de credenciales incorrectas y sin el de sesión caducada

### Requirement: Token CSRF en las peticiones que modifican
La SPA SHALL enviar en toda petición `POST`, `PUT`, `PATCH` o `DELETE` a la API la cabecera `X-XSRF-TOKEN` con el
valor de la cookie `XSRF-TOKEN`, si existe. En `GET`, `HEAD` y `OPTIONS` MUST NOT enviarla.

#### Scenario: Petición que modifica
- **WHEN** existe la cookie `XSRF-TOKEN` y la SPA envía `POST /api/auth/login`
- **THEN** la petición lleva `X-XSRF-TOKEN` con el valor de la cookie

#### Scenario: Petición de lectura
- **WHEN** la SPA envía `GET /api/auth/me`
- **THEN** la petición no lleva `X-XSRF-TOKEN`

### Requirement: Acceso cómodo desde el móvil
La pantalla de acceso SHALL usarse a 390 px de ancho sin desplazamiento horizontal, con el formulario en la parte
inferior de la pantalla y el botón «Entrar» a la vista al abrirse el teclado. Los campos SHALL admitir el
autocompletado de los gestores de contraseñas (`username` y `current-password`) y el usuario SHALL desactivar las
mayúsculas y la corrección automáticas. Los controles SHALL medir al menos 44 px de alto y el texto de los campos al
menos 16 px, para que iOS no haga zoom. El formulario SHALL enviarse también con la tecla Intro o «Ir» del teclado.
Desde 900 px de ancho, SHALL mostrarse a dos columnas.

#### Scenario: Acceso en móvil
- **WHEN** se abre `/acceso` a 390 px
- **THEN** el formulario ocupa el ancho disponible sin desplazamiento horizontal y el campo de usuario tiene
  `autocomplete="username"`, `autocapitalize="none"` y `autocorrect="off"`

#### Scenario: Enviar con el teclado
- **WHEN** se pulsa Intro en el campo de contraseña con ambos campos rellenos
- **THEN** se envía `POST /api/auth/login`

### Requirement: Animaciones sobrias
Los avisos del acceso, los errores de los campos, la apertura del menú «Más opciones» y la entrada del contenido tras
la pantalla de arranque SHALL animarse con transiciones breves de opacidad y desplazamiento o escala pequeños, de
como mucho 200 ms. Con la preferencia de movimiento reducido, MUST NOT animarse.

#### Scenario: Aparece un aviso
- **WHEN** aparece un aviso en la pantalla de acceso
- **THEN** entra con un fundido y un desplazamiento de unos pocos píxeles en 200 ms como mucho

#### Scenario: Movimiento reducido en el resto de la feature
- **WHEN** el sistema tiene activada la preferencia de reducir el movimiento y se abre el menú «Más opciones»
- **THEN** el menú aparece sin animación
