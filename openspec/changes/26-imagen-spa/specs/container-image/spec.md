## ADDED Requirements

### Requirement: App y API bajo la misma dirección

El sistema SHALL ofrecer una imagen Docker para Intel y ARM que sirva la app y reenvíe `/api` al backend, en la misma
dirección. El proceso MUST NOT ejecutarse como root. La imagen MUST arrancar aunque el backend no esté disponible.

#### Scenario: Iniciar sesión
- **WHEN** el usuario abre la app servida por la imagen e inicia sesión
- **THEN** entra y ve sus registros sin configurar nada más

#### Scenario: Abrir un enlace directo
- **WHEN** el usuario recarga la página o abre directamente la dirección de una sección
- **THEN** se abre esa sección

#### Scenario: Backend actualizado
- **WHEN** el backend se sustituye por otro contenedor con el mismo nombre
- **THEN** la API vuelve a responder sin reiniciar la imagen de la SPA

#### Scenario: Comprobación de salud
- **WHEN** Docker comprueba la salud del contenedor, con o sin dirección pública configurada
- **THEN** recibe una respuesta correcta, sin redirección

### Requirement: Redirección a la dirección pública

Si se configura una dirección pública, la imagen SHALL redirigir a ella, por HTTPS, toda petición que llegue sin HTTPS o con
otro nombre, y MUST conservar la ruta y los parámetros. Si no se configura, MUST NOT redirigir.

#### Scenario: Dirección corta
- **WHEN** el usuario abre `http://lessoner/clases`
- **THEN** llega a `https://lessoner.<tailnet>.ts.net/clases`

#### Scenario: Dirección completa
- **WHEN** el usuario abre `https://lessoner.<tailnet>.ts.net`
- **THEN** ve la app, sin redirección

#### Scenario: Sin dirección pública
- **WHEN** se arranca la imagen sin dirección pública y el usuario abre `http://localhost`
- **THEN** ve la app, sin redirección

### Requirement: Actualizaciones de la app instalada

La imagen SHALL servir con caché de larga duración los ficheros con hash, y todos los demás MUST comprobarse en cada visita.
Un fichero con hash que no existe MUST responder `404`.

#### Scenario: Versión nueva
- **WHEN** se actualiza la imagen y el usuario vuelve a abrir la app instalada
- **THEN** la app le avisa de que hay una versión nueva y puede actualizarla

#### Scenario: Fichero de una versión anterior
- **WHEN** el navegador pide un fichero con hash que ya no existe
- **THEN** recibe un `404`, no la página de inicio

### Requirement: Cabeceras de seguridad

Las respuestas SHALL llevar una CSP que solo permita recursos del propio origen y que impida mostrar la app dentro de otra
página. HSTS MUST enviarse solo cuando la petición ha llegado por HTTPS.

#### Scenario: Uso normal
- **WHEN** el usuario recorre todas las pantallas de la app
- **THEN** la CSP no bloquea nada

#### Scenario: Sin HTTPS
- **WHEN** la app se sirve en `http://localhost`
- **THEN** la respuesta no lleva HSTS

#### Scenario: Con HTTPS
- **WHEN** la petición ha llegado por HTTPS, también a `/api`
- **THEN** la respuesta lleva HSTS una sola vez

### Requirement: Publicación en cada merge

Cada merge a `main` con la CI en verde SHALL publicar la imagen para Intel y ARM en GitHub Container Registry, con las
etiquetas `latest` y el commit. La imagen MUST contener el mismo build que ha pasado la CI. `latest` MUST NOT retroceder a un
commit anterior.

#### Scenario: CI en verde
- **WHEN** se mergea una PR y la CI de `main` termina en verde
- **THEN** `latest` y la etiqueta de ese commit apuntan a la imagen nueva

#### Scenario: CI en rojo
- **WHEN** falla alguna comprobación o la imagen no pasa las suyas en alguna de las dos arquitecturas
- **THEN** no se publica nada y `latest` no cambia

#### Scenario: Pull request
- **WHEN** se abre o actualiza una PR
- **THEN** la CI construye y comprueba la imagen, pero no la publica

#### Scenario: Descarga
- **WHEN** alguien sin sesión en GitHub descarga la imagen
- **THEN** la obtiene
