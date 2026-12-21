## Purpose

El repaso con un test en la SPA: preparar o continuar el repaso, responder cada pregunta con la corrección al momento,
pedir pista o ver la solución al fallar escribiendo, y salir o abandonar.

## ADDED Requirements

### Requirement: Preparar o continuar el repaso
Al abrir `/tests/repaso` (desde «Empezar repaso» o «Continuar repaso»), la SPA SHALL pedir `POST /api/practice/tests` con
`timeZone` igual a la zona horaria del dispositivo, una sola vez, y mostrar mientras tanto «Preparando tu repaso…»,
«Primero, lo que lleva más tiempo esperando y lo que más te cuesta.» y la barra de 20 tramos encendiéndose en ola, con
una X «Volver a Tests». Con la respuesta (`201` o `200`), SHALL sustituir la ruta por `/tests/repaso/<id>` (sin dejar
`/tests/repaso` en el historial).

#### Scenario: Empezar
- **WHEN** se pulsa «Empezar repaso» en Tests y el servidor responde `201`
- **THEN** se ve `H149-Preparando-movil` (`estado` `preparando`) y después la primera pregunta en `/tests/repaso/<id>`

#### Scenario: Continuar
- **WHEN** se pulsa «Continuar repaso» con un repaso de 7 de 20 respondidas y el servidor responde `200`
- **THEN** se ve la pregunta 8, «8 de 20», con 7 tramos en negro y el octavo en amarillo

#### Scenario: Atrás desde la pregunta
- **WHEN** en la primera pregunta se usa el botón atrás del navegador
- **THEN** se vuelve a Tests, no a «Preparando»

### Requirement: Error al preparar
Si preparar el repaso falla (sin conexión, error del servidor o `409` `NOTHING_TO_PRACTICE`), la SPA SHALL mostrar «No se
ha podido preparar el repaso», «Comprueba la conexión y vuelve a intentarlo. No se ha empezado ningún repaso.»,
«Reintentar», que vuelve a pedirlo, y «Volver a Tests».

#### Scenario: Sin conexión
- **WHEN** `POST /api/practice/tests` falla por la red y se pulsa «Reintentar» con conexión
- **THEN** primero se ve `H149-PreparandoError-movil` y después la primera pregunta

### Requirement: Cabecera del repaso
La pantalla de pregunta SHALL ocupar toda la pantalla, sin la navegación de la app, con: la X «Salir del repaso»; «N de
M» (N = `number` de la pregunta actual, M = `questions`); y la barra de M tramos con las respondidas en negro, la actual
en amarillo y el resto en gris, como `role="progressbar"` con `aria-valuenow` = `answered` y `aria-valuemax` = M. Debajo,
el chip «Error» o «Mejora» según `entryType`. MUST NOT mostrar etiquetas ni la clase de la entrada.

#### Scenario: Pregunta 3 de 20
- **WHEN** la pregunta actual es la 3 de un repaso de 20 con 2 respondidas
- **THEN** se ve «3 de 20», 2 tramos negros, el tercero amarillo y 17 grises, como en `H149-Elegir-movil`

#### Scenario: Pregunta saltada
- **WHEN** el repaso pasa de 20 a 19 preguntas porque se editó una entrada
- **THEN** la barra tiene 19 tramos y se lee «de 19»

### Requirement: ¿Cuál es correcta?
Una pregunta `CHOOSE_CORRECT` SHALL mostrar el título «¿Cuál es correcta?» («¿Cuál suena más natural?» si `entryType` es
`IMPROVEMENT`) y las dos frases de `sentences`, en ese orden, en dos tarjetas grandes (al menos 92 px de alto) que forman
un grupo de opciones. Tocar una SHALL enviar la respuesta (`step` `CHOOSE`); con la corrección, la elegida se pone verde
(acierto) o roja (fallo), la correcta se marca en verde y la otra se atenúa.

#### Scenario: Error
- **WHEN** la pregunta es `CHOOSE_CORRECT` de un error
- **THEN** se ve «¿Cuál es correcta?» con las dos frases, como en `H149-Elegir-movil` (`estado` `pregunta`)

#### Scenario: Mejora
- **WHEN** la pregunta es de una mejora
- **THEN** se ve el chip «Mejora» y «¿Cuál suena más natural?», como en `H149-ElegirMejora-movil`

#### Scenario: Elegir
- **WHEN** se toca la segunda frase
- **THEN** la SPA envía `{step: CHOOSE, response: [<segunda frase>]}` con `elapsedMs`

### Requirement: Completa la frase con opciones
Una pregunta `FILL_GAP` en `mode` `CHOICE` SHALL mostrar «Completa la frase» y la frase (`parts`) con cada hueco como una
pastilla amarilla en su sitio, y las opciones del hueco a todo el ancho en la parte baja (al menos 56 px de alto). La
opción `""` SHALL mostrarse como «(nada)». Con dos huecos, se rellenan en orden: elegir rellena el primero, se ven las
opciones del segundo y «Hueco 2 de 2», y elegir en el segundo envía la respuesta con las dos opciones.

#### Scenario: Un hueco
- **WHEN** la pregunta es `FILL_GAP` `CHOICE` con un hueco
- **THEN** se ve como `H149-Opciones-movil` y tocar una opción envía `{step: CHOOSE, response: [<opción>]}`

#### Scenario: Dos huecos
- **WHEN** la pregunta tiene dos huecos y se elige en el primero
- **THEN** el primer hueco muestra lo elegido, se ven las opciones del segundo y «Hueco 2 de 2», como en
  `H149-OpcionesDosHuecos-movil`, y no se envía nada hasta elegir en el segundo

#### Scenario: Nada
- **WHEN** una de las opciones es `""`
- **THEN** se muestra como «(nada)» y elegirla envía `""`

### Requirement: Escribe lo que falta
Una pregunta `FILL_GAP` en `mode` `WRITE` SHALL mostrar «Escribe lo que falta», la frase arriba con lo escrito apareciendo
en el hueco, y un campo («Escribe lo que va en el hueco», sin autocorrección ni mayúscula automática) con «Comprobar»
pegados justo encima del teclado del móvil, sin que el teclado tape la frase. «Comprobar» o Intro SHALL enviar la
respuesta (`step` `WRITE`); con el campo vacío, no SHALL enviarse. Con dos huecos, el campo rellena el primero; Intro pasa
al segundo («Hueco 2 de 2») y «Comprobar» en el segundo envía los dos.

#### Scenario: Escribir
- **WHEN** se escribe «went» y se pulsa Intro
- **THEN** «went» aparece en el hueco mientras se escribe y la SPA envía `{step: WRITE, response: ["went"]}`, como en
  `H149-Escribir-movil` (`estado` `escribiendo`)

#### Scenario: Teclado abierto
- **WHEN** a 390 px se abre el teclado del móvil
- **THEN** el campo y «Comprobar» quedan encima del teclado y la frase sigue visible arriba

### Requirement: Acierto
Con `outcome` `CORRECT` o `CORRECT_WITH_HINT`, la SPA SHALL mostrar abajo un panel verde con un título que va variando
(«¡Bien!», «¡Eso es!», «¡Perfecto!»), la frase correcta (`correction.sentence`) con lo cambiado (`correction.changes`)
resaltado en amarillo, una línea que se vacía en 1 s y «Siguiente en un momento · toca para seguir ya». Pasado 1 s, o al
tocar la pantalla, SHALL pasar a la siguiente pregunta (`test.currentQuestion` de la respuesta).

#### Scenario: Acierto y avance solo
- **WHEN** se acierta la pregunta 3
- **THEN** se ve el panel de `H149-ElegirAcierto-movil` y, 1 s después, la pregunta 4 sin tocar nada

#### Scenario: Tocar para seguir
- **WHEN** se toca la pantalla con el panel de acierto
- **THEN** se pasa a la siguiente pregunta en ese momento

### Requirement: Fallo
Con `outcome` `WRONG`, la SPA SHALL marcar la respuesta como incorrecta en la pregunta (tarjeta o hueco en rojo) y mostrar
abajo un panel rojo suave con «Respuesta incorrecta» («La solución» si se pidió ver la solución), «Lo correcto» con la frase
correcta y lo cambiado resaltado, la explicación (`correction.explanation`, si la hay) y «Siguiente», que pasa a la
siguiente pregunta. El panel SHALL ocupar como mucho el 78 % del alto: una explicación larga hace scroll dentro y
«Siguiente» queda siempre visible. MUST NOT repetir la frase original.

#### Scenario: Fallo con opciones
- **WHEN** en un hueco con opciones se elige «have went» y la correcta es «went»
- **THEN** el hueco muestra «have went» en rojo y se ve el panel de `H149-OpcionesFallo-movil` con el título «Respuesta
  incorrecta»; no se avanza hasta pulsar «Siguiente»

#### Scenario: Explicación larga
- **WHEN** la explicación ocupa más que el panel
- **THEN** la explicación hace scroll dentro del panel y «Siguiente» sigue visible, como en
  `H149-OpcionesFalloLargo-movil`

#### Scenario: Sin explicación
- **WHEN** la entrada no tiene explicación
- **THEN** el panel muestra «Lo correcto» y «Siguiente», sin hueco vacío

### Requirement: Pista o solución al fallar escribiendo
Con `outcome` `RETRY`, la SPA SHALL mostrar lo escrito en rojo en el hueco y un panel con «Respuesta incorrecta», «Pide una pista
para verlo con opciones y volver a intentarlo, o mira la solución.», «Ver solución» y «Pedir pista» (principal).
- «Pedir pista» SHALL mostrar «Elige lo que va en el hueco», el chip «Con pista», lo escrito tachado en el hueco, «Si
  aciertas con pista, la entrada se queda en su nivel.» y las opciones de la pregunta; elegir envía `step` `HINT`.
- «Ver solución» SHALL enviar `step` `SOLUTION` y mostrar el panel «La solución».

#### Scenario: Fallo escribiendo
- **WHEN** se escribe «goed» y la respuesta es `RETRY`
- **THEN** se ve `H149-EscribirFallo-movil`, con el título «Respuesta incorrecta»

#### Scenario: Pedir pista y acertar
- **WHEN** se pulsa «Pedir pista» y se elige «went»
- **THEN** se ve `H149-EscribirPista-movil`, la SPA envía `{step: HINT, response: ["went"]}` y, con `CORRECT_WITH_HINT`,
  el panel de acierto

#### Scenario: Ver solución
- **WHEN** se pulsa «Ver solución»
- **THEN** la SPA envía `{step: SOLUTION, response: []}` y se ve `H149-EscribirSolucion-movil`

### Requirement: Continuar donde lo dejé
Al abrir `/tests/repaso/<id>`, la SPA SHALL pedir `GET /api/practice/tests/<id>` y mostrar la pregunta actual en su
estado: si está en `WRITE_FAILED`, directamente el panel de «Respuesta incorrecta» con lo escrito (`writtenAttempt`). Si el repaso
ya no está a medias (`COMPLETED` o `ABANDONED`), SHALL ir a su resultado; si no existe (`404`), a Tests.

#### Scenario: Volver tras fallar escribiendo
- **WHEN** se sale tras fallar escribiendo y se vuelve con «Continuar repaso»
- **THEN** se ve la misma pregunta con lo escrito en rojo y «Pedir pista» y «Ver solución»

### Requirement: Respuesta sin guardar
Si enviar una respuesta falla por la red o por un error del servidor (`5xx`), la SPA SHALL mostrar «No se ha guardado tu
respuesta» con «Reintentar», MUST NOT avanzar ni mostrar la corrección, y SHALL conservar lo escrito o elegido.
«Reintentar» SHALL volver a enviar exactamente la misma respuesta. Si el servidor responde `409`
`PRACTICE_QUESTION_UNAVAILABLE`, la SPA SHALL volver a pedir el repaso y seguir en su pregunta actual, sin aviso; con
`409` `PRACTICE_TEST_FINISHED`, ir al resultado.

#### Scenario: Sin conexión escribiendo
- **WHEN** se escribe «went», se pulsa «Comprobar» sin conexión
- **THEN** se ve `H149-EscribirErrorGuardar-movil` con «went» aún en el campo, y «Reintentar» con conexión muestra la
  corrección

#### Scenario: Entrada editada mientras tanto
- **WHEN** se responde una pregunta cuya entrada se editó en otro sitio y el servidor responde `409`
  `PRACTICE_QUESTION_UNAVAILABLE`
- **THEN** la SPA vuelve a pedir el repaso y muestra la nueva pregunta actual

### Requirement: Salir o abandonar
La X (y Esc en escritorio) SHALL abrir la hoja «¿Salir del repaso?», con «Llevas N de M. Lo que has respondido ya
cuenta.» y:
- «Seguir más tarde» («Lo retomas desde Tests, donde lo dejaste»): vuelve a Tests sin llamar al servidor;
- «Abandonar repaso» («Las K que faltan siguen para repasar», K = M − N), en rojo: pide
  `POST /api/practice/tests/<id>/abandon` y va al resultado del repaso;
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

### Requirement: Terminar el repaso
Cuando una respuesta deja el repaso en `COMPLETED`, tras su corrección (al pasar el segundo del acierto o al pulsar
«Siguiente» en un fallo) la SPA SHALL abrir `/tests/repaso/<id>/resultado`. Hasta que exista la pantalla de resultado
(reinalx/mic-lessoner#152), esa ruta SHALL llevar a Tests. Al responder o abandonar, el resumen de Tests SHALL volver a
pedirse al entrar en Tests.

#### Scenario: Última pregunta
- **WHEN** se acierta la pregunta 20 de 20
- **THEN** tras el panel de acierto se abre `/tests/repaso/<id>/resultado`

### Requirement: Repaso en escritorio
Desde 900 px, la pantalla SHALL seguir `H149-Pregunta-escritorio`: modo concentrado sin menú lateral, cabecera con
«Salir» a la izquierda, «N de M» y la barra en el centro y los atajos a la derecha; columna de 640 px como máximo; las
opciones en una fila con su número en `kbd`; y el panel de corrección en su sitio, bajo la frase, sin hoja. Los atajos
SHALL ser: 1, 2 y 3 para elegir opción o tarjeta; Intro para comprobar y para «Siguiente»; Esc para salir. Lo que se haga
con el teclado MUST NOT animarse.

#### Scenario: Atajos
- **WHEN** a 1280 px en una pregunta con opciones se pulsa 2
- **THEN** se elige la segunda opción, y con el panel de fallo abierto, Intro pasa a la siguiente pregunta

#### Scenario: Escribir en escritorio
- **WHEN** a 1280 px la pregunta es de escribir
- **THEN** el campo y «Comprobar» con `kbd` «Intro» están bajo la frase, como en `H149-PreguntaEscribir-escritorio`

#### Scenario: Fallo en escritorio
- **WHEN** a 1280 px se falla una pregunta
- **THEN** el panel bajo la frase se titula «Respuesta incorrecta», como en `H149-PreguntaFallo-escritorio`

### Requirement: Movimiento del repaso
Cada pregunta nueva SHALL entrar con un desplazamiento de 16 px desde la derecha en 200 ms; el panel de corrección y la
hoja de salir SHALL subir con la curva de iOS (280–300 ms); los botones se encogen a 0,97 al pulsarlos; un fallo MUST NOT
sacudir nada. Con movimiento reducido, solo fundidos.

#### Scenario: Movimiento reducido
- **WHEN** el sistema pide reducir el movimiento y se responde una pregunta
- **THEN** el panel y la pregunta siguiente aparecen con un fundido, sin desplazarse
