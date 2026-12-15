## MODIFIED Requirements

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
