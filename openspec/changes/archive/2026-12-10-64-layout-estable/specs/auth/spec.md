## MODIFIED Requirements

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
