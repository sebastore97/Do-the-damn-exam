
Aplicación web responsive para realizar exámenes tipo test

# Temario
El contenido del cual se extraen las preguntas se encuentra en el directorio .fuentes_de_conocimiento/
el directorio solo está disponible de manera local en el directorio del proyecto, no se sube a github.

# Reglas
- Utilizar solo html, css y javascript puro.
- Las preguntas se guardan en fromato JSON.
- Cada examen está formado por 40 preguntas.
- Para aprobar el text/examen se debe obtener una puntuación >= 5 puntos.
- 3 preguntas incorrectas descuentan una pregunta correcta.
- Las preguntas sin contestar no suman ni restan.
- Las preguntas se almacenan en el directorio .banco_de_preguntas/nombre_de_la_fuente_de_conocimiento ,por ejemplo: .banco_de_preguntas/roboetica/
- Las preguntas se almacenan en directorios expecificando el capitulo/bloque del cual se extrajo.
- Las preguntas de los examenes/test deben aparecer en orden aleatorio. El orden de selección de las respuestas de las preguntas también debe ser aleatorio.
- Un examen/test no puede tener preguntas repetidas.
- Solo se permite seleccionar una respuesta por pregunta.
- Cada pregunta tiene 5 opciones de respuesta pero solo una es correcta.
- Al finalizar el examen/test debe aparecer la puntuación obtenida, indicar si la respuesta marcada es correcta, si no lo es, debe indicar la solución correcta.