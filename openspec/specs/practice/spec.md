# practice Specification

## Purpose
El apartado «Tests» de la SPA: qué tiene el estudiante para repasar hoy, si le toca repasar, si tiene un repaso a
medias o está al día, y el aviso en la navegación cuando toca repasar.

El repaso con un test en la SPA: preparar o continuar el repaso, responder cada pregunta con la corrección al momento,
pedir pista o ver la solución al fallar escribiendo, y salir o abandonar.

El resultado de un repaso en la SPA: cuánto ha acertado el estudiante, qué ha fallado, qué ha conseguido y qué puede hacer
después, al terminarlo, al abandonarlo o al volver a abrirlo.

## Requirements

### Requirement: Resumen de repaso al entrar en Tests
La pantalla «Tests» (`/tests`) SHALL pedir `GET /api/practice/summary` con `timeZone` igual a la zona horaria del
dispositivo cada vez que se entra en ella, también al volver de un repaso, y SHALL volver a pedirlo al registrar,
editar, eliminar o restaurar una entrada y al empezar o terminar una clase. Mientras refresca, SHALL seguir mostrando
las cifras anteriores.

#### Scenario: Zona del dispositivo
- **WHEN** el dispositivo está en `Europe/Madrid` y se abre «Tests»
- **THEN** la SPA pide `GET /api/practice/summary?timeZone=Europe%2FMadrid`

#### Scenario: Volver a entrar
- **WHEN** se sale de «Tests» y se vuelve a entrar
- **THEN** la SPA vuelve a pedir el resumen

#### Scenario: Entrada registrada
- **WHEN** con «Tests» abierta se registra una entrada desde el botón de nueva entrada
- **THEN** la SPA vuelve a pedir el resumen y la cifra se actualiza

### Requirement: Tarjeta de repaso
Cuando hay algo para repasar (`dueEntries` > 0) y no hay repaso a medias, la pantalla SHALL mostrar la tarjeta de
repaso con: la cifra `dueEntries` en grande y «para repasar»; una barra de dos tramos proporcionales a `newEntries`
y `recallEntries` con la leyenda «N nuevas · N para recordar» (sin el tramo ni su leyenda si es 0); el botón «Empezar
repaso», que lleva a `/tests/repaso`, y la nota «Hasta 20 preguntas». Con más de 20 para repasar SHALL mostrar el
total. Si `reminder` es `true`, la tarjeta SHALL ir resaltada en amarillo suave con el chip «Te toca repasar» y
«Llevas N clases sin repasar» (N = `finishedClassesSinceLastPractice`); si no, neutra, con el chip «Para hoy» y
«Repasa cuando te venga bien».

#### Scenario: Te toca repasar
- **WHEN** el resumen trae `dueEntries` 18, `newEntries` 6, `recallEntries` 12, `reminder` `true` y
  `finishedClassesSinceLastPractice` 2
- **THEN** la tarjeta es amarilla, con «Te toca repasar», «Llevas 2 clases sin repasar», «18 para repasar», «6 nuevas ·
  12 para recordar», «Empezar repaso» y «Hasta 20 preguntas», como en `H146-Tests-movil` (`estado` `toca`)

#### Scenario: Sin aviso
- **WHEN** el resumen trae `dueEntries` 18 y `reminder` `false`
- **THEN** la tarjeta es blanca, con «Para hoy» y «Repasa cuando te venga bien», como en `H146-TestsNormal-movil`

#### Scenario: Más de 20
- **WHEN** el resumen trae `dueEntries` 45
- **THEN** la tarjeta dice «45 para repasar» y «Hasta 20 preguntas»

#### Scenario: Solo nuevas
- **WHEN** el resumen trae `newEntries` 4 y `recallEntries` 0
- **THEN** la barra tiene un solo tramo y la leyenda solo dice «4 nuevas»

#### Scenario: Empezar
- **WHEN** se pulsa «Empezar repaso»
- **THEN** la SPA abre `/tests/repaso`

### Requirement: Repaso a medias
Si el resumen trae `inProgressTest`, la tarjeta SHALL mostrar en su lugar el chip «Repaso a medias», «Sigue donde lo
dejaste», la cifra `answered` en grande con «de N respondidas» (N = `questions`), una barra de N tramos con los
respondidos marcados, «Lo que has respondido ya cuenta. Te quedan M.» (M = `questions` − `answered`), el botón
«Continuar repaso», que lleva a `/tests/repaso`, y la nota «Puedes abandonarlo desde dentro». MUST NOT ofrecer
empezar otro repaso.

#### Scenario: Siete de veinte
- **WHEN** el resumen trae `inProgressTest` con `answered` 7 y `questions` 20
- **THEN** la tarjeta muestra «7», «de 20 respondidas», 7 de 20 tramos marcados, «Te quedan 13.» y «Continuar
  repaso», sin «Empezar repaso», como en `H146-TestsMedias-movil`

#### Scenario: Repaso a medias aunque toque repasar
- **WHEN** el resumen trae `inProgressTest` y `reminder` `true`
- **THEN** la tarjeta es la del repaso a medias y «Tests» lleva el punto en la navegación

### Requirement: Al día
Si hay entradas, no hay nada para repasar y no hay repaso a medias, la pantalla SHALL mostrar «Estás al día», «Nada
pendiente por hoy. Lo practicado vuelve cuando toca.» y «Siguiente repaso: <día>, con N» con `nextReview`. El día SHALL
escribirse con el día de la semana y el número («jueves 18») si cae en los próximos 7 días, y con el mes («lunes 18 de
enero») si cae más tarde.

#### Scenario: Siguiente repaso esta semana
- **WHEN** hoy es martes 15 de diciembre de 2026 y el resumen trae `nextReview` `{date: 2026-12-17, entries: 5}`
- **THEN** se ve «Estás al día» y «Siguiente repaso: jueves 17, con 5», como en `H146-TestsAlDia-movil`

#### Scenario: Siguiente repaso más adelante
- **WHEN** hoy es martes 15 de diciembre de 2026 y `nextReview` es `{date: 2027-01-18, entries: 2}`
- **THEN** se ve «Siguiente repaso: lunes 18 de enero, con 2»

### Requirement: Sin entradas
Si el propietario no tiene entradas (`totalEntries` 0) y no hay repaso a medias, la pantalla SHALL mostrar solo «Aún no
hay nada que repasar», «Tus repasos salen de los errores y mejoras que registras. Apunta el primero y podrás
practicarlo aquí.» y el botón «Registrar un error», que abre la hoja de nueva entrada. MUST NOT mostrar el progreso ni
los repasos anteriores.

#### Scenario: Primera vez
- **WHEN** el resumen trae `totalEntries` 0
- **THEN** se ve el estado vacío de `H146-TestsVacia-movil` y al pulsar «Registrar un error» se abre la hoja de nueva
  entrada

### Requirement: Carga y error del resumen
Mientras no hay resumen, la pantalla SHALL mostrar solo la tarjeta y una sección en gris de `H155-TestsCargando-movil`, anunciadas
como «Cargando tus repasos». Si hay resumen y aún no hay progreso, SHALL mostrar la tarjeta de repaso y la sección en gris. Si
la petición del resumen falla, SHALL mostrar solo «No se han podido cargar tus repasos», «Comprueba la conexión. Hasta entonces
no se puede empezar un repaso.» y «Reintentar», que vuelve a pedir el resumen y el progreso.

#### Scenario: Cargando
- **WHEN** el resumen aún no ha respondido
- **THEN** se ven la tarjeta y una sección en gris, sin cifras ni botones

#### Scenario: Error y reintento
- **WHEN** la petición responde `500` y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ve el error de `H155-Tests-movil` (`estado` `error`), sin «Empezar repaso», y después el resumen

#### Scenario: Falta el progreso
- **WHEN** el resumen ya ha llegado y el progreso no
- **THEN** «Empezar repaso» ya se puede pulsar y debajo se ve la sección en gris

### Requirement: Aviso «te toca repasar» en la navegación
Cuando el resumen trae `reminder` `true`, «Tests» SHALL mostrar en la navegación, desde cualquier sección, un punto
negro de 8 px sin número: sobre su icono en la barra inferior del móvil y al final de su fila en el menú lateral de
escritorio. Su nombre accesible SHALL ser «Tests, te toca repasar». Si `reminder` es `false`, mientras no se conoce el
resumen o si no se ha podido cargar, MUST NOT mostrarse el punto y el nombre accesible SHALL ser «Tests». El backend ya
devuelve `reminder` `false` con una clase en curso.

#### Scenario: Toca repasar en móvil
- **WHEN** el resumen trae `reminder` `true` y se está en «Registros» a 390 px
- **THEN** «Tests» lleva el punto sobre su icono y se anuncia como «Tests, te toca repasar», como en
  `H146-AvisoNav-movil`

#### Scenario: Toca repasar en escritorio
- **WHEN** el resumen trae `reminder` `true` a 1280 px
- **THEN** la fila «Tests» del menú lateral lleva el punto al final, como en `H146-Tests-escritorio`

#### Scenario: Empieza una clase
- **WHEN** había punto y se empieza una clase
- **THEN** la SPA vuelve a pedir el resumen y, con `reminder` `false`, el punto desaparece

#### Scenario: Sin aviso
- **WHEN** el resumen trae `reminder` `false` o la petición falla
- **THEN** «Tests» no lleva punto y se anuncia como «Tests»

### Requirement: Tests en escritorio
Desde 900 px, la pantalla SHALL seguir `H155-Tests-escritorio`, con un máximo de 960 px: título «Tests», la tarjeta de repaso a
todo el ancho (la cifra a la izquierda y «Empezar repaso», de 220 × 48 px, con su nota a la derecha) y debajo dos filas de dos
secciones con la misma altura en cada fila: «Tus niveles» y «Tus resultados», y «Se te resisten» y «Repasos anteriores». Si no
caben dos por fila, SHALL ir una debajo de otra. Con tres secciones, «Repasos anteriores» SHALL ocupar la fila entera.

#### Scenario: Escritorio
- **WHEN** se abre «Tests» a 1280 px con algo para repasar y las cuatro secciones
- **THEN** la tarjeta de repaso ocupa como mucho 960 px, el botón «Empezar repaso» está a la derecha de la cifra y las secciones
  están en dos filas de dos

#### Scenario: Sin entradas que se resistan
- **WHEN** se abre a 1280 px sin ninguna entrada que se resista
- **THEN** «Repasos anteriores» ocupa la segunda fila entera

### Requirement: Movimiento en Tests
La tarjeta de repaso y las secciones de «Tests» SHALL entrar con un fundido y 6 px de subida en 260 ms, escalonadas a 0, 45, 85,
115 y 140 ms; las barras de niveles y de resultados MUST NOT animarse. Los botones SHALL encogerse a escala 0,97 al pulsarlos y
las filas SHALL cambiar de fondo al pasar el puntero y al pulsarlas. El punto de la navegación SHALL aparecer con un fundido y
escala de 0,9 a 1 en 150 ms; la carga SHALL ser estática. Con movimiento reducido, solo fundidos.

#### Scenario: Movimiento reducido
- **WHEN** el sistema pide reducir el movimiento y se abre «Tests»
- **THEN** las tarjetas aparecen solo con un fundido, sin subir, y el punto aparece sin escalar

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
- si además hay un repaso a medias (`inProgressTest`), «Tienes un repaso a medias» en lugar de «Otro repaso, si te apetece» y
  «Continuar repaso» en lugar de «Empezar otro repaso», con el mismo destino;
- si es 0 y hay `nextReview`: «Estás al día», «Siguiente repaso: <día>, con N» (con el formato del día de Tests) y «Volver a
  Tests».

Mientras llega el resumen, SHALL verse un bloque de carga en su sitio, sin cifras anteriores al repaso. Si el resumen falla
o no hay siguiente repaso, SHALL quedar solo «Volver a Tests». El resto del resultado MUST NOT esperar al resumen.

#### Scenario: Quedan entradas
- **WHEN** el resumen trae `dueEntries` 7
- **THEN** se ve «7», «Te quedan para hoy» y «Empezar otro repaso», que abre `/tests/repaso`

#### Scenario: Resultado antiguo con un repaso a medias
- **WHEN** desde «Repasos anteriores» se abre un resultado y el resumen trae `dueEntries` 13 e `inProgressTest`
- **THEN** se ve «Continuar repaso», que abre `/tests/repaso`, y no «Empezar otro repaso»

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

### Requirement: Progreso al entrar en Tests
La pantalla «Tests» SHALL pedir `GET /api/practice/progress` cada vez que se entra en ella, a la vez que el resumen, y volver a
pedirlo tras responder o abandonar un repaso y al registrar, editar, eliminar o restaurar una entrada. Mientras refresca,
SHALL seguir mostrando lo anterior.

Con la tarjeta de repaso, el repaso a medias o «Estás al día», SHALL mostrar debajo, en este orden, «Tus niveles», «Tus
resultados», «Se te resisten» y «Repasos anteriores», con títulos de 18 px. Sin entradas, MUST NOT mostrar ninguna.

#### Scenario: Orden de las secciones
- **WHEN** hay entradas que repasar, 12 repasos completos y 7 entradas que se resisten
- **THEN** se ven la tarjeta de repaso y las cuatro secciones, en el orden de `H155-Tests-movil` (`historial` `completo`)

#### Scenario: Volver de un repaso
- **WHEN** se termina un repaso y se vuelve a Tests
- **THEN** los niveles y «Repasos anteriores» ya cuentan ese repaso, sin recargar

#### Scenario: Entrada eliminada
- **WHEN** se elimina una entrada que se resiste y se vuelve a Tests
- **THEN** ya no sale en «Se te resisten» ni cuenta en su nivel, y «Repasos anteriores» no cambia

### Requirement: Tus niveles
«Tus niveles» SHALL mostrar «Cada acierto sube la entrada de nivel y la aleja más.» y seis barras con su cifra encima y su plazo
debajo: Nuevas (hoy), N1 (1 día), N2 (3 días), N3 (7 días), N4 (14 días) y N5 (30 días); en escritorio, «Nivel 1» a «Nivel
5». El alto de cada barra SHALL ser proporcional al del escalón con más entradas; un escalón sin ninguna SHALL mostrar 0 y una
línea gris. Un lector de pantalla SHALL leer cada escalón con su cifra y su plazo.

La última fila SHALL mostrar «N dominadas» con «Vuelven a los 60 días para comprobarlas» («1 dominada» y «Vuelve a los 60 días
para comprobarla») y abrir `/tests/dominadas`. Con 0, SHALL decir «0 dominadas» y «Se dominan al acertarlas en el nivel 5», y
MUST NOT ser un enlace.

#### Scenario: Reparto
- **WHEN** el progreso trae `newEntries` 6, 8 entradas en el nivel 1 y ninguna en el nivel 5
- **THEN** la barra de N1 es la más alta, la de Nuevas es más baja, y N5 muestra «0» con la línea gris

#### Scenario: Nueve dominadas
- **WHEN** `masteredEntries` es 9 y se pulsa la fila «9 dominadas»
- **THEN** se abre `/tests/dominadas`

#### Scenario: Ninguna dominada
- **WHEN** `masteredEntries` es 0
- **THEN** se ve «0 dominadas» con «Se dominan al acertarlas en el nivel 5» y no hay enlace

### Requirement: Tus resultados
Con `results`, «Tus resultados» SHALL mostrar «N repasos completos» (`completedTests`) a la derecha del título, el porcentaje
(`scorePercentage`) en grande con «de aciertos» y «Últimos N repasos completos», y una barra por cada repaso de `tests`, del más
antiguo al más reciente, de alto igual a su porcentaje sobre un fondo que marca el 100 %. La última SHALL ir en negro con su
fecha y su porcentaje debajo («16 dic · 85%»), y bajo la primera, su fecha. Las barras SHALL tener como texto alternativo todos
los porcentajes en orden. Sin `results`, la sección MUST NOT mostrarse. MUST NOT comentar si se sube o se baja.

#### Scenario: Diez repasos
- **WHEN** `completedTests` es 12, `scorePercentage` 77 y `tests` trae 10
- **THEN** se ve «12 repasos completos», «77%», «Últimos 10 repasos completos» y 10 barras, como en `H155-Tests-movil`

#### Scenario: Cuatro repasos
- **WHEN** `tests` trae 4
- **THEN** se ve «Últimos 4 repasos completos» y 4 barras

#### Scenario: Un solo repaso
- **WHEN** hay un único repaso completo
- **THEN** no se ve «Tus resultados» y el repaso sale en «Repasos anteriores», como en `H155-TestsUnRepaso-movil`

### Requirement: Se te resisten
«Se te resisten» SHALL mostrar las entradas de `topStruggling`: la frase corregida con lo cambiado en amarillo, «Nivel N»
debajo y a la derecha el número de fallos con «fallos», sin rojo. Cada una SHALL abrir el detalle de su entrada. Si
`strugglingEntries` es mayor que 3, una fila al pie, «Ver las N», SHALL abrir `/tests/se-resisten`. Sin ninguna, la sección MUST
NOT mostrarse.

#### Scenario: Siete entradas
- **WHEN** `strugglingEntries` es 7
- **THEN** se ven 3 entradas y «Ver las 7», que abre `/tests/se-resisten`

#### Scenario: Tres entradas
- **WHEN** `strugglingEntries` es 3
- **THEN** se ven las 3 sin fila al pie

#### Scenario: Ninguna
- **WHEN** `strugglingEntries` es 0
- **THEN** la sección no se ve y no queda ningún hueco

### Requirement: Repasos anteriores en Tests
«Repasos anteriores» SHALL mostrar los repasos de `lastTests`, cada uno con su porcentaje, su fecha («Mié 16 dic», con el año si
no es el actual) y «N preguntas · T» con el tiempo en el formato del resultado; uno incompleto SHALL llevar el chip gris
«Incompleto» y «7 de 20 preguntas · 2 min». Cada uno SHALL abrir su resultado. Si `finishedTests` es mayor que 3, una fila al
pie, «Ver los N», SHALL abrir `/tests/anteriores`. Sin ninguno, SHALL mostrar «Aún no has terminado ningún repaso» y «Aquí verás
cada uno con lo que acertaste y lo que fallaste.».

#### Scenario: Catorce repasos
- **WHEN** `finishedTests` es 14 y el segundo de `lastTests` es incompleto
- **THEN** se ven 3 repasos, el segundo con el chip «Incompleto», y «Ver los 14»

#### Scenario: Abrir un repaso
- **WHEN** se pulsa un repaso
- **THEN** se abre `/tests/repaso/<id>/resultado`, sin celebración

#### Scenario: Ninguno
- **WHEN** `finishedTests` es 0
- **THEN** se ve el estado vacío de `H155-TestsSinRepasos-movil`

### Requirement: Fallo al cargar el progreso
Si el resumen carga y el progreso no, la tarjeta de repaso SHALL seguir utilizable y en el sitio de las secciones SHALL verse «No
se han podido cargar tus repasos.» con «Reintentar», que vuelve a pedir el progreso.

#### Scenario: Reintentar
- **WHEN** el progreso responde `500`, el resumen carga y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ven «Empezar repaso» y el aviso, y después las secciones

### Requirement: Lista de repasos anteriores
`/tests/anteriores` SHALL mostrar los repasos de `GET /api/practice/tests`, pedidos con la zona del dispositivo, agrupados por mes
(«Diciembre 2026 · 5 repasos», con el total del mes), del más reciente al más antiguo y con las mismas filas que en Tests. Bajo
el título SHALL verse «14 repasos · 2 incompletos», sin la segunda parte si no hay ninguno. Con un solo repaso o incompleto,
SHALL ir en singular.

#### Scenario: Lista
- **WHEN** hay 14 repasos en noviembre y diciembre, 2 de ellos incompletos
- **THEN** se ven los dos meses con sus totales y «14 repasos · 2 incompletos», como en `H155-Repasos-movil`

#### Scenario: Volver del resultado
- **WHEN** se abre un repaso de la lista y se vuelve atrás
- **THEN** se ve la lista con los repasos que ya estaban cargados

### Requirement: Listas de entradas que se resisten y dominadas
`/tests/se-resisten` y `/tests/dominadas` SHALL mostrar las entradas de `GET /api/practice/entries` (`filter` `STRUGGLING` y
`MASTERED`), con «N entradas» bajo el título («1 entrada»). Cada una SHALL abrir el detalle de su entrada.
- «Se te resisten»: las mismas filas que en Tests y la nota «Las que has fallado dos veces o más. Cuando una llega al nivel 4,
  sale de aquí.».
- «Dominadas»: la frase con lo cambiado en amarillo y «Dominada el 16 dic · Vuelve el 14 feb» (la primera fecha, con el año si no
  es el actual), y la nota «Vuelven a los 60 días para comprobar que no se te han olvidado. Si fallas una, vuelve al nivel 1.».
  Si ya le toca, «Vuelve hoy».

#### Scenario: Se te resisten
- **WHEN** se abre `/tests/se-resisten` con 7 entradas
- **THEN** se ven «7 entradas», las filas de más a menos fallos y la nota, como en `H155-Resisten-movil`

#### Scenario: Dominadas
- **WHEN** se abre `/tests/dominadas` y la primera se dominó el 16 de diciembre
- **THEN** su fila dice «Dominada el 16 dic · Vuelve el 14 feb», como en `H155-Dominadas-movil`

#### Scenario: Dominada que ya toca
- **WHEN** a una dominada le tocaba ayer
- **THEN** su fila dice «Vuelve hoy»

### Requirement: Carga, error y páginas de las listas
Las tres listas SHALL cargar la página siguiente al acercarse al final, como «Clases», y volver a pedirse cuando cambian los
repasos o las entradas. Mientras llega la primera, SHALL verse cinco filas en gris, anunciadas como «Cargando repasos» o
«Cargando entradas». Si falla, SHALL verse «No se han podido cargar tus repasos.» («…tus entradas.» en las otras dos) con
«Reintentar». Si falla una página posterior, SHALL conservarse lo cargado y poderse reintentar.

Una lista que se queda sin nada SHALL llevar a Tests, donde su sección ya no se ve o está vacía.

#### Scenario: Segunda página
- **WHEN** hay 45 repasos y se llega al final de los 20 primeros
- **THEN** se añaden los 20 siguientes y un mes partido entre las dos páginas sigue siendo un solo grupo

#### Scenario: Error
- **WHEN** la primera página responde `500` y se pulsa «Reintentar» con el servidor ya disponible
- **THEN** primero se ve `H155-RepasosError-movil` y después la lista

#### Scenario: Lista vacía
- **WHEN** se edita la frase de la única entrada que se resiste, abierta desde su lista, y se cierra el detalle
- **THEN** se ve Tests, sin la sección «Se te resisten»

### Requirement: Navegación de las listas
Las tres listas SHALL tener arriba una flecha «Volver a Tests», y en el móvil MUST NOT mostrar la barra inferior. En escritorio
SHALL seguir `H155-Repasos-escritorio`: enlace «Tests», título de 32 px y 640 px de ancho como máximo, con «Tests» activa en el
menú.

#### Scenario: Volver
- **WHEN** se abre una lista desde Tests y se pulsa la flecha
- **THEN** se vuelve a Tests y «atrás» no lleva otra vez a la lista

#### Scenario: Enlace directo
- **WHEN** se abre `/tests/dominadas` escribiendo la dirección y se pulsa la flecha
- **THEN** se abre Tests

### Requirement: Repaso de una entrada en su detalle
El bloque «Repaso de esta entrada» SHALL mostrar, según `review` de `GET /api/entries/{id}`:
- «Nivel N de 5», o «Dominada» con el trofeo, o «Nueva» si es `null`;
- «Le toca»: «Hoy» si es nueva, le toca hoy o va atrasada; «Mañana»; «Mié 23 dic» si es dentro de 7 días o menos; «14 feb» si es
  más tarde. «Hoy» es el día en la zona del dispositivo;
- cinco tramos, llenos hasta su nivel: todos si está dominada y ninguno si es nueva;
- «N aciertos» y «N fallos» («1 acierto», «1 fallo»), con un punto verde y otro rojo suave; si es nueva, «Aún no la has repasado».

Tras responder un repaso, el detalle SHALL mostrar el estado nuevo. Al editar la frase original o la corregida, SHALL pasar a
«Nueva» en cuanto se guarda; al editar lo demás, no cambia.

#### Scenario: Nivel 1
- **WHEN** `review` trae `level` 1, `correctAnswers` 4, `wrongAnswers` 5 y le toca hoy
- **THEN** se ve «Nivel 1 de 5», «Hoy», un tramo lleno, «4 aciertos» y «5 fallos», como en `H155-Detalle-movil`

#### Scenario: Nueva
- **WHEN** `review` es `null`
- **THEN** se ve «Nueva», «Hoy», cinco tramos vacíos y «Aún no la has repasado»

#### Scenario: Dominada
- **WHEN** hoy es 16 de diciembre y `review` trae `mastered` `true` y `dueAt` el 14 de febrero
- **THEN** se ve «Dominada» con el trofeo, «14 feb» y los cinco tramos llenos

#### Scenario: Atrasada
- **WHEN** le tocaba hace 3 días
- **THEN** se ve «Hoy»

#### Scenario: Frase editada
- **WHEN** en el detalle de una entrada del nivel 3 se cambia la frase corregida y se guarda
- **THEN** el bloque dice «Nueva», sin volver a abrir el detalle
