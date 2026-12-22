## Purpose

El resultado de un repaso en la SPA: cuánto ha acertado el estudiante, qué ha fallado, qué ha conseguido y qué puede hacer
después, al terminarlo, al abandonarlo o al volver a abrirlo.

## ADDED Requirements

### Requirement: Pantalla de resultado
`/tests/repaso/<id>/resultado` SHALL pedir `GET /api/practice/tests/<id>/result` y mostrar el resultado a pantalla
completa, sin la navegación de la app, con una X «Volver a Tests» y «Repaso · <día>» (el día de `finishedAt` en la zona del
dispositivo: «miércoles 16», con el mes si fue hace 7 días o más y con el año si no es el actual). SHALL verse igual al
terminar el repaso y al volver a abrirlo más tarde, salvo la celebración.

#### Scenario: Resultado normal
- **WHEN** se termina un repaso con 15 bien, 2 con pista y 3 fallos
- **THEN** a 390 px se ve `H152-Resultado-movil` (`estado` `normal`)

#### Scenario: Resultado antiguo
- **WHEN** el 21 de diciembre de 2026 se abre el resultado de un repaso terminado el miércoles 2 de diciembre
- **THEN** la cabecera dice «Repaso · miércoles 2 de diciembre»

### Requirement: Porcentaje y mensaje
La tarjeta de arriba SHALL mostrar `scorePercentage` en grande, siempre en negro, y un mensaje:

| Resultado | Mensaje |
|---|---|
| `perfect` | «¡Perfecto!» |
| 80 % o más | «¡Muy bien!» |
| De 50 % a 79 % | «Vas por buen camino» |
| Menos del 50 % | «Venga, ánimo» |

Un 100 % que no es `perfect` (con alguna pista o incompleto) SHALL mostrar «¡Muy bien!», con la tarjeta blanca normal y sin
celebración. Debajo del mensaje: si es `perfect`, «20 de 20, y sin pedir ni una pista.»; con menos del 50 %, «Los fallos son
los que más te enseñan, y volverán pronto para que los practiques.»; en los demás casos, «Has acertado 17 de 20.» (los
aciertos con pista cuentan). MUST NOT usar rojo para el porcentaje ni el mensaje.

#### Scenario: Buen resultado
- **WHEN** `scorePercentage` es 85, con 17 aciertos de 20
- **THEN** se ve «85 %», «¡Muy bien!» y «Has acertado 17 de 20.»

#### Scenario: Límites de los mensajes
- **WHEN** `scorePercentage` es 80, 79, 50 y 49
- **THEN** los mensajes son «¡Muy bien!», «Vas por buen camino», «Vas por buen camino» y «Venga, ánimo»

#### Scenario: Todo bien con una pista
- **WHEN** `scorePercentage` es 100 y `perfect` es `false` porque se usó una pista
- **THEN** se ve «100 %», «¡Muy bien!» y «Has acertado 20 de 20.», en la tarjeta blanca y sin celebración

#### Scenario: Mal resultado
- **WHEN** `scorePercentage` es 45
- **THEN** se ve `H152-Resultado-movil` (`estado` `flojo`), con «Venga, ánimo» y el porcentaje en negro

### Requirement: Barra y leyenda
La tarjeta SHALL mostrar una barra de `questions` tramos en el orden del repaso: verde si se acertó, amarillo si se acertó
con pista, rojo suave si se falló y gris las que quedaron sin responder. Debajo, la leyenda «15 bien · 2 con pista ·
3 fallos · 6 min», sin las que son 0. El tiempo (`elapsedMs`) SHALL ir en minutos redondeados; por debajo de un minuto, en
segundos («40 s»), y desde una hora, «1 h 5 min».

#### Scenario: Orden de los tramos
- **WHEN** en un repaso de 20 se falló la primera pregunta y se acertó la segunda con pista
- **THEN** el primer tramo es rojo suave y el segundo amarillo

#### Scenario: Sin pistas
- **WHEN** `correctWithHint` es 0 y `wrong` es 1
- **THEN** la leyenda no menciona las pistas y dice «1 fallo»

#### Scenario: Pregunta saltada
- **WHEN** `questions` es 19
- **THEN** la barra tiene 19 tramos

### Requirement: Repaso incompleto
Si `status` es `ABANDONED`, la tarjeta SHALL mostrar el chip «Incompleto · respondiste N de M» (N = `answered`, M =
`questions`) y añadir al texto las que faltan: «Has acertado 5 de las 7 que respondiste. Las 13 que faltan siguen para
repasar.»; con menos del 50 %, el texto de ánimo seguido de «Las 13 que faltan siguen para repasar.». MUST NOT haber
celebración.

#### Scenario: Siete de veinte
- **WHEN** se abandona un repaso de 20 con 7 respondidas, 5 de ellas bien
- **THEN** se ve `H152-Resultado-movil` (`estado` `incompleto`), con 71 % y 13 tramos grises al final

#### Scenario: Incompleto con todo bien
- **WHEN** se abandona un repaso con 5 respondidas, todas bien
- **THEN** se ve «100 %», «¡Muy bien!» y el chip «Incompleto · respondiste 5 de 20», sin celebración

### Requirement: Tus respuestas
«Tus respuestas» SHALL tener una fila por grupo, en este orden: «Falladas», «Con pista» y «Acertadas», cada una con su
número y plegada al entrar; un grupo con 0 MUST NOT salir. Tocar una fila SHALL desplegarla o plegarla, sin plegar las
demás. Desplegada, SHALL mostrar sus preguntas en el orden del repaso, cada una con la frase correcta (`sentence`) y lo
cambiado (`changes`) en amarillo y, en las falladas, «Respondiste» con `response` tachado: `""` se muestra como «(nada)» y
dos huecos se separan con « · ».

#### Scenario: Desplegar las falladas
- **WHEN** se toca «Falladas» con 3 fallos
- **THEN** se ven las 3 preguntas con su respuesta tachada, como en `H152-Resultado-movil` (`estado` `desplegado`)

#### Scenario: Grupo vacío
- **WHEN** no se usó ninguna pista
- **THEN** no hay fila «Con pista»

#### Scenario: Con pista y acertadas
- **WHEN** se despliega «Con pista» o «Acertadas»
- **THEN** cada pregunta muestra la frase correcta con el cambio en amarillo, sin «Respondiste»

#### Scenario: Dos huecos, uno vacío
- **WHEN** `response` de una fallada es `["have been", ""]`
- **THEN** se lee «Respondiste have been · (nada)»

### Requirement: Abrir la entrada de una pregunta
Tocar una pregunta desplegada SHALL abrir el detalle de su entrada (`/entradas/<entryId>`). Si `entryId` es `null` porque
la entrada se ha eliminado, la pregunta SHALL verse igual pero sin enlace ni flecha. Al volver al resultado, los grupos
SHALL seguir desplegados como estaban.

#### Scenario: Abrir la entrada
- **WHEN** se toca una pregunta de «Falladas»
- **THEN** se abre el detalle de su entrada, y al cerrarlo se vuelve al resultado con «Falladas» desplegado

#### Scenario: Entrada eliminada
- **WHEN** se despliega «Falladas» y una de sus preguntas tiene `entryId` `null`
- **THEN** se ven su frase y su respuesta, sin flecha, y tocarla no hace nada

### Requirement: Lo que has conseguido
Si alguna respuesta tiene `mastered`, SHALL mostrarse el bloque verde con trofeo «N dominadas» («1 dominada»), «Vuelven a
los 60 días para comprobarlas» («Vuelve a los 60 días para comprobarla» si es 1) y sus frases con el cambio en amarillo. Si
alguna tiene `restarted`, «N vuelven a empezar» («1 vuelve a empezar») y «Las verás pronto otra vez» («La verás pronto otra
vez» si es 1), sin contar las falladas que no bajaron. La sección SHALL titularse «Lo que has conseguido» si hay dominadas y
«Para seguir practicando» si solo hay entradas que vuelven a empezar. Sin ninguna de las dos, la sección MUST NOT mostrarse.

#### Scenario: Dominadas y vuelven a empezar
- **WHEN** 2 respuestas tienen `mastered` y 3 `restarted`
- **THEN** se ve «Lo que has conseguido» con «2 dominadas», sus dos frases y «3 vuelven a empezar», como en
  `H152-Resultado-movil` (`estado` `normal`)

#### Scenario: Una sola dominada y una sola que vuelve a empezar
- **WHEN** 1 respuesta tiene `mastered` y 1 `restarted`
- **THEN** se ve «1 dominada» con «Vuelve a los 60 días para comprobarla» y «1 vuelve a empezar» con «La verás pronto otra
  vez»

#### Scenario: Fallos que no bajan
- **WHEN** hay 3 falladas y solo una tiene `restarted`
- **THEN** se ve «1 vuelve a empezar» y «Falladas» sigue diciendo 3

#### Scenario: Primer repaso
- **WHEN** hay 5 falladas, todas de entradas nuevas, y ninguna dominada
- **THEN** no se ve ni «Lo que has conseguido» ni «Para seguir practicando»

### Requirement: Siguiente paso
Al entrar en el resultado, la SPA SHALL volver a pedir `GET /api/practice/summary` y mostrar, con las cifras recién
pedidas:
- si `dueEntries` es mayor que 0: «N», «Te quedan para hoy» («Te queda para hoy» si es 1) y «Otro repaso, si te apetece»;
  «Empezar otro repaso», que lleva a `/tests/repaso`, y «Volver a Tests»;
- si es 0 y hay `nextReview`: «Estás al día», «Siguiente repaso: <día>, con N» (con el formato del día de Tests) y «Volver a
  Tests».

Mientras llega el resumen, SHALL verse un bloque de carga en su sitio, sin cifras anteriores al repaso. Si el resumen falla
o no hay siguiente repaso, SHALL quedar solo «Volver a Tests». El resto del resultado MUST NOT esperar al resumen.

#### Scenario: Quedan entradas
- **WHEN** el resumen trae `dueEntries` 7
- **THEN** se ve «7», «Te quedan para hoy» y «Empezar otro repaso», que abre `/tests/repaso`

#### Scenario: Al día
- **WHEN** hoy es miércoles 16 de diciembre de 2026 y el resumen trae `dueEntries` 0 y `nextReview`
  `{date: 2026-12-18, entries: 5}`
- **THEN** se ve «Estás al día», «Siguiente repaso: viernes 18, con 5» y «Volver a Tests», sin «Empezar otro repaso», como en
  `H152-Resultado-movil` (`estado` `aldia`)

#### Scenario: Cifras recientes
- **WHEN** antes del repaso el resumen en caché decía 27 y, tras responder 20, el servidor dice 7
- **THEN** el resultado nunca muestra 27

#### Scenario: Falla el resumen
- **WHEN** el resultado carga y el resumen responde `500`
- **THEN** se ve el resultado entero y «Volver a Tests», sin cifras de lo que queda

### Requirement: Celebración del repaso perfecto
Con `perfect` `true`, la tarjeta SHALL ser amarilla, con «100 %», «¡Perfecto!» y «20 de 20, y sin pedir ni una pista.».
Solo al llegar desde la última pregunta recién respondida, SHALL celebrarse como en `H152-Celebracion-movil` y
`H152-BarraConfeti`: la tarjeta entra, los tramos se encienden uno tras otro (25 ms entre cada uno), el 100 % da un salto a
los 640 ms y los tramos saltan como confeti por detrás de los textos, hasta los 2,3 s. MUST NOT bloquear la pantalla ni
taparla a los lectores de pantalla. Al recargar, volver atrás, cerrar el detalle de una entrada o volver a abrir el
resultado, la tarjeta SHALL verse ya quieta. Dominar entradas MUST NOT lanzar la celebración.

#### Scenario: Recién terminado
- **WHEN** se acierta la última pregunta de un repaso perfecto
- **THEN** se ve la secuencia de `H152-PerfectoSecuencia-movil`, y «Volver a Tests» funciona mientras dura

#### Scenario: Volver a abrirlo
- **WHEN** se recarga el resultado de un repaso perfecto, o se vuelve a él desde el detalle de una entrada
- **THEN** se ve la tarjeta amarilla quieta, sin confeti ni salto

#### Scenario: Fallo de carga al terminar
- **WHEN** se termina un repaso perfecto, el resultado falla al cargar y «Reintentar» funciona
- **THEN** se ve la celebración

#### Scenario: Perfecto con preguntas saltadas
- **WHEN** `perfect` es `true` y `questions` es 19
- **THEN** se lee «19 de 19, y sin pedir ni una pista.» y la barra tiene 19 tramos

### Requirement: Carga, error y repaso sin resultado
Mientras llega el resultado, SHALL verse el esqueleto de `H152-Resultado-movil` (`estado` `cargando`), anunciado como
«Cargando el resultado». Si falla, «No se ha podido cargar el resultado», «Tus respuestas están guardadas. Comprueba la
conexión y vuelve a intentarlo.», «Reintentar» y «Volver a Tests». Si el servidor responde `404` (no hay resultado o el
repaso no existe), la SPA SHALL ir a Tests sustituyendo la ruta, sin mostrar error.

#### Scenario: Error y reintento
- **WHEN** la petición responde `500` y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ve `H152-Resultado-movil` (`estado` `error`) y después el resultado

#### Scenario: Sin resultado
- **WHEN** se abre el resultado de un repaso abandonado sin responder nada y el servidor responde `404`
  `PRACTICE_RESULT_NOT_FOUND`
- **THEN** se abre Tests

### Requirement: Resultado en escritorio
Desde 900 px, la pantalla SHALL seguir `H152-Resultado-escritorio`: sin menú lateral, cabecera con «Volver a Tests» y `kbd`
«Esc»; una banda con el porcentaje, el mensaje, la barra y la leyenda, y a la derecha el siguiente paso («Te quedan 7 para
hoy» con «Empezar otro repaso», o «Estás al día. Siguiente: viernes 18, con 5» con «Volver a Tests»); y debajo dos columnas,
«Tus respuestas» y lo conseguido, con un máximo de 960 px. Sin la segunda, «Tus respuestas» SHALL ocupar todo el ancho.
Los estados incompleto, cargando y error SHALL tener los mismos textos y acciones que en el móvil. `Esc` SHALL volver a
Tests; Intro MUST NOT empezar otro repaso si no se ha llevado el foco a su botón.

#### Scenario: Escritorio
- **WHEN** a 1280 px se abre un resultado con entradas para hoy
- **THEN** se ve `H152-Resultado-escritorio` (`estado` `normal`), con «Empezar otro repaso» dentro de la banda

#### Scenario: Intro al llegar
- **WHEN** se responde la última pregunta con el teclado y se vuelve a pulsar Intro al aparecer el resultado
- **THEN** sigue viéndose el resultado y no empieza otro repaso

#### Scenario: Esc
- **WHEN** en el resultado se pulsa `Esc`
- **THEN** se abre Tests

#### Scenario: Incompleto en escritorio
- **WHEN** a 1280 px se abre el resultado de un repaso abandonado
- **THEN** la banda muestra el chip «Incompleto · respondiste 7 de 20» encima del mensaje

### Requirement: Movimiento del resultado
La tarjeta, «Tus respuestas», lo conseguido y el siguiente paso SHALL entrar con un fundido y 6 px de subida (260 ms),
escalonados a 0, 60, 110 y 150 ms, y los tramos de la barra, uno tras otro. Con movimiento reducido SHALL haber solo
fundidos: ni desplazamientos, ni salto, ni confeti, también en un repaso perfecto.

#### Scenario: Movimiento reducido
- **WHEN** el sistema pide reducir el movimiento y se termina un repaso perfecto
- **THEN** la tarjeta amarilla aparece con un fundido de 200 ms, sin salto ni confeti

## MODIFIED Requirements

### Requirement: Salir o abandonar
La X (y Esc en escritorio) SHALL abrir la hoja «¿Salir del repaso?», con «Llevas N de M. Lo que has respondido ya
cuenta.» y:
- «Seguir más tarde» («Lo retomas desde Tests, donde lo dejaste»): vuelve a Tests sin llamar al servidor;
- «Abandonar repaso» («Las K que faltan siguen para repasar», K = M − N), en rojo: pide
  `POST /api/practice/tests/<id>/abandon` y, con la respuesta, va al resultado del repaso, sustituyendo la ruta; si no se
  había respondido ninguna pregunta (`answered` 0), va a Tests, porque no hay resultado;
- «Seguir repasando»: cierra la hoja.

La hoja ya es la confirmación: MUST NOT pedir otra.

#### Scenario: Hoja de salir
- **WHEN** con 2 de 20 respondidas se pulsa la X
- **THEN** se ve `H149-Salir-movil` con «Llevas 2 de 20» y «Las 18 que faltan siguen para repasar»

#### Scenario: Seguir más tarde
- **WHEN** se pulsa «Seguir más tarde»
- **THEN** se vuelve a Tests y su tarjeta muestra el repaso a medias

#### Scenario: Abandonar
- **WHEN** se pulsa «Abandonar repaso»
- **THEN** la SPA envía `POST /api/practice/tests/<id>/abandon` y abre `/tests/repaso/<id>/resultado`

#### Scenario: Abandonar sin responder
- **WHEN** en la primera pregunta, sin haber respondido nada, se pulsa «Abandonar repaso»
- **THEN** la SPA envía `POST /api/practice/tests/<id>/abandon` y abre Tests, sin pasar por el resultado

### Requirement: Terminar el repaso
Cuando una respuesta deja el repaso en `COMPLETED`, tras su corrección (al pasar el segundo del acierto o al pulsar
«Siguiente» en un fallo) la SPA SHALL abrir `/tests/repaso/<id>/resultado`, sustituyendo la ruta de la pregunta: volver
atrás desde el resultado lleva a Tests, no al repaso terminado. Al responder o abandonar, el resumen de Tests SHALL volver
a pedirse al entrar en Tests o en el resultado.

#### Scenario: Última pregunta
- **WHEN** se acierta la pregunta 20 de 20
- **THEN** tras el panel de acierto se abre `/tests/repaso/<id>/resultado`

#### Scenario: Atrás desde el resultado
- **WHEN** se termina un repaso empezado desde Tests y en el resultado se usa el botón atrás del navegador
- **THEN** se vuelve a Tests
