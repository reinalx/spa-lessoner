## ADDED Requirements

### Requirement: Sección «Por tipo de error»
Métricas SHALL mostrar, debajo de «Evolución», la sección «Por tipo de error» con la misma cabecera que las demás: el
título y la línea «Errores por etiqueta · <periodo> frente a <periodo de comparación>» (sin «frente a …» cuando no hay
periodo anterior para comparar). La sección SHALL seguir el periodo elegido arriba y comparar con el mismo periodo de
comparación que el resumen, también cuando se han elegido fechas propias. Se ve en los mismos casos que «Evolución»:
sin nada apuntado, Métricas solo muestra su estado vacío.

#### Scenario: Cabecera con comparación
- **WHEN** el periodo es «Mes» el 10 de diciembre
- **THEN** la sección dice «Por tipo de error» y «Errores por etiqueta · 1–10 dic frente a 1–10 nov»

#### Scenario: Sigue el periodo de arriba
- **WHEN** se cambia el periodo a «Semana»
- **THEN** la sección pide y muestra los errores por etiqueta de esta semana frente a la anterior

#### Scenario: Sin nada apuntado
- **WHEN** el usuario no tiene nada apuntado
- **THEN** se ve el estado vacío de Métricas y no se ve la sección «Por tipo de error»

### Requirement: Dónde más fallo
La sección SHALL mostrar, en una tarjeta oscura con el título «Dónde más fallo», las etiquetas en las que más falla en
el periodo (como mucho 3, nunca «Sin etiqueta»), cada una con su puesto (el primero sobre amarillo), su nombre y su
número de errores («5 errores», «1 error»). Con menos de 3 etiquetas con errores, muestra las que haya.

#### Scenario: Las tres primeras
- **WHEN** las etiquetas con más errores son «Tiempos verbales» (5), «Gramática» (3) y «Preposiciones» (3)
- **THEN** la tarjeta muestra 1 «Tiempos verbales» 5 errores, 2 «Gramática» 3 errores y 3 «Preposiciones» 3 errores

#### Scenario: Sin etiqueta no se destaca
- **WHEN** «Sin etiqueta» tiene más errores que cualquier etiqueta
- **THEN** no aparece en «Dónde más fallo»

### Requirement: Lo que he mejorado
Con periodo anterior para comparar, la sección SHALL mostrar la tarjeta «Lo que he mejorado» con las etiquetas que
devuelve el servidor como mejoradas (como mucho 3), cada una con su nombre, «N errores menos» («1 error menos») o «Ya
no la fallas» si ahora tiene 0, y «antes → ahora» («9 → 3»). Si ninguna ha mejorado, SHALL decir «Ninguna etiqueta ha
bajado frente a <periodo de comparación>.».

#### Scenario: Mejoras
- **WHEN** «Preposiciones» pasa de 9 a 3 y «Collocations» de 3 a 0
- **THEN** se ve «Preposiciones», «6 errores menos», «9 → 3», y «Collocations», «Ya no la fallas», «3 → 0»

#### Scenario: Ninguna mejora
- **WHEN** ninguna etiqueta ha mejorado frente a 1–10 nov
- **THEN** la tarjeta dice «Ninguna etiqueta ha bajado frente a 1–10 nov.»

### Requirement: Ranking de etiquetas
La sección SHALL mostrar la tarjeta «Todas las etiquetas» con la línea de ayuda «Toca una para ver sus registros.» («Haz
clic en una para ver sus registros.» en escritorio) y una fila por etiqueta en el orden del servidor, con su nombre, una
barra proporcional a sus errores frente a la que más tiene (naranja; gris y con el nombre en gris para «Sin etiqueta»),
su número de errores y, con periodo anterior para comparar, el veredicto y «antes N». El veredicto SHALL llevar flecha y
palabra: «↑ Sube» (ámbar), «↓ Baja» (verde), «= Estable» (gris) o «Nueva» (amarillo, sin flecha). En el móvil SHALL
verse las 6 primeras y, si hay más, el botón «Ver las N etiquetas», que despliega el resto con un fundido y pasa a «Ver
menos» con la flecha girada; en escritorio se ven todas, como tabla, sin ese botón.

#### Scenario: Fila con veredicto
- **WHEN** «Tiempos verbales» tiene 5 errores, 4 en el periodo de comparación y veredicto «Sube»
- **THEN** su fila muestra «Tiempos verbales», la barra completa, «5», «↑ Sube» y «antes 4»

#### Scenario: Etiqueta nueva
- **WHEN** «Phrasal verbs» tiene 2 errores y ninguno en el periodo de comparación
- **THEN** su fila muestra «Nueva» sin flecha y «antes 0»

#### Scenario: Dejada de fallar
- **WHEN** «Collocations» tiene 0 errores y 3 en el periodo de comparación
- **THEN** aparece al final del ranking con «0», sin barra, «↓ Baja» y «antes 3»

#### Scenario: Más de seis etiquetas en el móvil
- **WHEN** hay 10 filas en el ranking en el móvil
- **THEN** se ven 6 y «Ver las 10 etiquetas»; al pulsarlo se ven las 10 y el botón dice «Ver menos»

#### Scenario: Escritorio
- **WHEN** hay 10 filas en el ranking en escritorio
- **THEN** se ven las 10 en la tabla, a la derecha de la columna con «Dónde más fallo» y «Lo que he mejorado»

### Requirement: Sin periodo anterior para comparar
Si el servidor indica que no hay datos de comparación, la sección SHALL mostrar «Dónde más fallo» y el ranking sin
veredictos ni «antes N», sin la tarjeta «Lo que he mejorado», con la línea de ayuda «Aún no hay un periodo anterior para
comparar. Toca una para ver sus registros.» y la cabecera sin «frente a …».

#### Scenario: Primera semana de uso
- **WHEN** el periodo de comparación no tiene datos
- **THEN** la cabecera dice «Errores por etiqueta · 1–10 dic», las filas no tienen veredicto y no se ve «Lo que he
  mejorado»

### Requirement: Sin errores en el periodo
Si el periodo no tiene errores pero el periodo de comparación sí, la sección SHALL mostrar una tarjeta oscura con un
check amarillo, «Ningún error en este periodo» y «En <periodo de comparación> apuntaste N.», y debajo «Lo que he
mejorado»; sin «Dónde más fallo» ni ranking. Si no hay errores en ninguno de los dos, SHALL mostrar la misma tarjeta con
«Sin errores en este periodo», sin la segunda línea ni más tarjetas.

#### Scenario: Ningún error en este periodo
- **WHEN** el periodo no tiene errores y en 1–10 nov hubo 19
- **THEN** se ve «Ningún error en este periodo», «En 1–10 nov apuntaste 19.» y «Lo que he mejorado»

#### Scenario: Sin errores en ninguno
- **WHEN** ninguno de los dos periodos tiene errores
- **THEN** se ve «Sin errores en este periodo» y no hay ranking

### Requirement: Abrir los registros de una etiqueta
Cada fila del ranking y cada etiqueta de «Dónde más fallo» y «Lo que he mejorado» SHALL ser un enlace con flecha que
abre Registros con estos filtros, y solo estos: el periodo de la sección como periodo personalizado, el tipo «Error» y
la etiqueta (o «Sin etiqueta»). La búsqueda de Registros SHALL vaciarse. El enlace SHALL tener un nombre accesible con la
etiqueta, sus errores, los del periodo de comparación si los hay y «Ver sus registros» («Tiempos verbales: 5 errores, 4
en 1–10 nov. Ver sus registros»). Al pulsarlo se marca su fondo; en escritorio, también al pasar el ratón.

#### Scenario: Abrir una etiqueta
- **WHEN** con «Mes» el 10 de diciembre se toca «Preposiciones»
- **THEN** se abre Registros con los filtros «1 dic – 10 dic», «Error» y «Preposiciones», y muestra sus 3 errores

#### Scenario: Abrir «Sin etiqueta»
- **WHEN** se toca la fila «Sin etiqueta»
- **THEN** se abre Registros con el periodo, «Error» y «Sin etiqueta», y muestra solo los errores sin etiquetas

#### Scenario: Se quitan los filtros anteriores
- **WHEN** en Registros estaba activo «Pendientes» y una búsqueda, y se toca una etiqueta en Métricas
- **THEN** Registros muestra solo el periodo, «Error» y esa etiqueta, sin búsqueda

### Requirement: Carga y error de «Por tipo de error»
Mientras cargan los errores por etiqueta, la sección SHALL mostrar un esqueleto con la forma de las dos tarjetas
destacadas (nombre accesible «Cargando los errores por tipo»). Si la petición falla, SHALL mostrar solo en la sección el
aviso «No se han podido cargar tus errores por tipo.» con «Reintentar», que vuelve a pedirlos, sin afectar al resumen ni
a la evolución. Al cambiar de periodo, la sección SHALL mantener lo anterior hasta tener lo nuevo, sin volver al
esqueleto.

#### Scenario: Fallo solo en la sección
- **WHEN** la petición de errores por etiqueta responde `500` y el resumen carga bien
- **THEN** el resumen se ve y la sección muestra el aviso con «Reintentar»; al pulsarlo, vuelve a pedir y muestra los
  datos

#### Scenario: Cambio de periodo
- **WHEN** se pasa de «Mes» a «Semana»
- **THEN** la sección no vuelve al esqueleto y cambia a los datos de la semana cuando llegan
