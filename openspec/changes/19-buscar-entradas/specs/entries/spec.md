## ADDED Requirements

### Requirement: Buscador en móvil
Por debajo de 900 px, al tocar el botón «Buscar» (lupa) del encabezado de «Registros», el encabezado SHALL sustituirse
por una barra de búsqueda con, de izquierda a derecha: el botón «Salir de la búsqueda» (←), el campo de búsqueda con
la etiqueta accesible «Buscar en mis entradas», el texto de ejemplo «Buscar en frases y explicaciones», una lupa y el
botón «Borrar la búsqueda» (✕), y el botón de filtros de #55. El campo SHALL quedar enfocado (con el teclado abierto).
La barra MUST NOT mostrar el título «Registros» ni «Más opciones». Los chips de filtros activos SHALL seguir debajo.

#### Scenario: Abrir la búsqueda
- **WHEN** el usuario toca «Buscar» en «Registros» en el móvil
- **THEN** ve «Salir de la búsqueda», el campo enfocado con «Buscar en frases y explicaciones» y el botón de filtros,
  y deja de ver el título «Registros» y «Más opciones»

#### Scenario: Borrar el texto
- **WHEN** hay texto en el campo y el usuario toca «Borrar la búsqueda»
- **THEN** el campo queda vacío y enfocado, se ve la lista normal y la barra de búsqueda sigue abierta

#### Scenario: Salir de la búsqueda
- **WHEN** el usuario toca «Salir de la búsqueda»
- **THEN** el texto se borra, vuelve el encabezado con «Registros», «Buscar» y «Más opciones», se ve la lista normal y
  el foco vuelve a «Buscar»

### Requirement: Buscador en escritorio
Desde 900 px, a la derecha del título «Registros» SHALL verse siempre el campo de búsqueda con la etiqueta accesible
«Buscar en mis entradas», el texto de ejemplo «Buscar en frases y explicaciones», una lupa, la pista `/` y, cuando
tiene texto, el botón «Borrar la búsqueda». Pulsar `/` fuera de un campo de texto y sin un diálogo o menú abierto SHALL
enfocar el campo sin escribir la «/».

#### Scenario: Atajo para enfocar
- **WHEN** el usuario pulsa `/` en «Registros» sin estar escribiendo en otro campo
- **THEN** el campo de búsqueda queda enfocado, con el texto que tuviera y sin una «/» de más

#### Scenario: Atajo mientras se escribe
- **WHEN** el usuario pulsa `/` dentro de otro campo de texto o con un desplegable de filtros abierto
- **THEN** el campo de búsqueda no se enfoca y la tecla actúa con normalidad

### Requirement: Resultados mientras se escribe
La lista de «Registros» SHALL mostrar solo las entradas que coinciden con el texto escrito, pedidas al servidor
tras 300 ms sin teclear, sin espacios en los extremos y con los espacios seguidos unidos. Con menos de 2 caracteres
SHALL verse la lista normal, sin búsqueda. La búsqueda MUST combinarse con los filtros activos de #55, y los resultados
SHALL mantener el orden por fecha y la agrupación por días. Mientras llegan los resultados de un texto nuevo SHALL
seguir viéndose los anteriores.

#### Scenario: Buscar con un error de escritura
- **WHEN** el usuario escribe «expectd» y hay una entrada «It is expected that the guys will come.» → «The guys are
  expected to come.»
- **THEN** a los 300 ms la lista muestra solo las entradas que devuelve el servidor para «expectd», agrupadas por días

#### Scenario: Pocos caracteres
- **WHEN** el campo tiene «e»
- **THEN** se ve la lista normal, con la banda de pendientes, y no se pide ninguna búsqueda

#### Scenario: Con filtros activos
- **WHEN** hay filtros activos y el usuario busca «expectd»
- **THEN** la petición lleva los filtros y el texto, y el contador de la fila de filtros dice el total de entradas que
  cumplen las dos cosas

#### Scenario: Recordada mientras la app está abierta
- **WHEN** el usuario busca «expectd», abre otra pestaña de la app o el detalle de una entrada y vuelve a «Registros»
- **THEN** el campo sigue con «expectd» y la lista con sus resultados; tras recargar la app, «Registros» arranca sin
  búsqueda

### Requirement: Subrayado de lo que coincide
En cada resultado SHALL subrayarse en gris (2 px, separado 3 px del texto, sin fondo y con el color del texto) cada
tramo que el servidor indica en `highlights`: en la frase original, en la forma correcta (dentro del marcador amarillo
de la corrección si cae en él), en la explicación y en el chip de cada etiqueta que coincide. El subrayado MUST NOT
cambiar el texto ni el marcador amarillo. Una entrada cuyos tramos están vacíos SHALL verse sin subrayado.

#### Scenario: Subrayado en los tres textos
- **WHEN** la búsqueda «expectd» trae la entrada con «expected» en la frase original, la forma correcta y la
  explicación
- **THEN** la palabra «expected» se ve subrayada en gris en los tres sitios, y en la forma correcta dentro del marcador
  amarillo

#### Scenario: Subrayado en una etiqueta
- **WHEN** la búsqueda «prepo» trae una entrada con las etiquetas «Gramática» y «Preposiciones»
- **THEN** en el chip «Preposiciones» se ve subrayado «Prepo» y el chip «Gramática» se ve igual que siempre

#### Scenario: Solo coincide la clase
- **WHEN** la búsqueda «sarah» trae una entrada solo porque su clase se llama «Clase con Sarah»
- **THEN** la entrada se ve sin ningún subrayado

### Requirement: Contador y banda durante la búsqueda
Mientras hay una búsqueda de 2 caracteres o más, en móvil SHALL verse «N entradas» («1 entrada» si es una) encima de
los resultados cuando no hay filtros activos; con filtros activos, el contador de su fila SHALL contar búsqueda y
filtros juntos. En escritorio SHALL contar búsqueda y filtros el contador de la fila de filtros de #55. La banda de
entradas pendientes MUST NOT verse mientras hay búsqueda.

#### Scenario: Contador en móvil sin filtros
- **WHEN** la búsqueda «expectd» devuelve una entrada y no hay filtros activos
- **THEN** encima de los resultados se lee «1 entrada» y no se ve la banda de pendientes

### Requirement: Sin coincidencias
Si la búsqueda no devuelve ninguna entrada, SHALL verse, en lugar de la lista, un aviso con una lupa gris, el título
«Nada coincide con «<texto buscado>»» y «Revisa lo que has escrito o prueba con otra palabra.». Si además hay filtros
activos, SHALL ofrecer el botón «Quitar filtros», que quita los filtros y mantiene la búsqueda. Este aviso SHALL
sustituir a «Ninguna entrada con estos filtros» y a «Aún no hay entradas» mientras hay búsqueda.

#### Scenario: Sin coincidencias y sin filtros
- **WHEN** el usuario busca «phrasal verb» y no hay coincidencias ni filtros activos
- **THEN** ve «Nada coincide con «phrasal verb»» y «Revisa lo que has escrito o prueba con otra palabra.», sin botón

#### Scenario: Sin coincidencias con filtros
- **WHEN** el usuario busca «phrasal verb» con filtros activos y no hay coincidencias
- **THEN** ve además «Quitar filtros»; al tocarlo se quitan los filtros, el campo sigue con «phrasal verb» y la lista
  muestra los resultados de la búsqueda sin filtros

### Requirement: Error al buscar
Si la búsqueda falla, SHALL verse el aviso de error de #52 («No se han podido cargar tus entradas.» con «Reintentar»)
sin perder el texto escrito. «Reintentar» SHALL repetir la misma búsqueda.

#### Scenario: Reintentar sin perder el texto
- **WHEN** la búsqueda «expectd» falla y el usuario toca «Reintentar»
- **THEN** el campo sigue con «expectd» y se vuelve a pedir la misma búsqueda

### Requirement: El detalle recorre los resultados
Las flechas anterior y siguiente del detalle (#61) abierto desde una búsqueda SHALL recorrer solo las entradas de los
resultados visibles.

#### Scenario: Flechas con búsqueda
- **WHEN** la búsqueda devuelve tres entradas y el usuario abre el detalle de la segunda
- **THEN** «anterior» y «siguiente» llevan a la primera y a la tercera de los resultados
