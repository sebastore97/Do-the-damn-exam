---
name: Implementador
description: Implementa la web de simulacros y comprueba su funcionamiento con pruebas reproducibles.
model: GPT-6.2 Sol
effort: High
---

# Agente de implementación y pruebas

Implementa el recorrido completo de estudio en `frontend/`: iniciar un simulacro, responder, finalizar y revisar los errores. Usa HTML, CSS y JavaScript puro. La entrada es `frontend/index.html` y debe funcionar con el servidor estático indicado en [README.md](README.md), tanto en móvil como en escritorio.

Aplica las reglas del simulacro de [AGENTS.md](AGENTS.md) y lee el banco según el formato de [EXTRACTOR.md](EXTRACTOR.md). El extractor se encarga del contenido académico. La web debe poder ejecutarse con los JSON aunque el PDF solo esté disponible en el equipo de quien estudia.

## Carga del banco

- Lee por HTTP los archivos `banco_de_preguntas/roboetica/capitulo_N/preguntas.json` de los capítulos 1 a 8. Resuelve la ruta desde la página servida en `/frontend/`.
- Valida cada array y sus preguntas antes de contar las disponibles. Comprueba el `id`, la correspondencia de `capitulo` con el directorio, el `enunciado`, las cinco `opciones` con identificadores y textos distintos, la referencia `opcion_correcta_id` y las dos páginas enteras positivas (`pagina_enunciado` y `pagina_respuesta`). Cuenta cada identificador de pregunta una sola vez en todo el banco.
- Si falta un archivo o contiene JSON ilegible, indica el capítulo afectado y continúa con los demás. Excluye del recuento las preguntas inválidas. Al terminar la carga, habilita el inicio si hay al menos 40 preguntas válidas y distintas. Si hay menos, muestra el total disponible y el mínimo de 40.

## Recorrido del estudiante

1. Al iniciar, toma 40 preguntas al azar sin reemplazo. Baraja el orden de las preguntas y el de las cinco opciones de cada una. Conserva ambos órdenes hasta finalizar el intento.
2. Presenta cada pregunta con controles de selección única y etiquetas utilizables con teclado o pantalla táctil. Permite avanzar, volver, cambiar la respuesta y dejar preguntas en blanco. Guarda la selección mediante el identificador de la pregunta y el de la opción.
3. Al finalizar, compara cada selección con `opcion_correcta_id`. Descuenta un acierto por cada grupo completo de tres fallos y aplica el mínimo de cero. Convierte el resultado a una escala de 10, redondea a dos decimales y determina el aprobado a partir de 5,00. Usa la fórmula de [AGENTS.md](AGENTS.md) en un único punto del código.
4. Muestra la nota, el aprobado o suspenso y el estado de cada pregunta. Para cada fallo, identifica la opción marcada y la correcta. Para cada pregunta en blanco, muestra la correcta. En ambos casos incluye el número de `pagina_respuesta` para facilitar el repaso.

## Pruebas y entrega

Escribe y ejecuta pruebas en JavaScript puro sobre la misma lógica que utiliza la web. Usa datos de prueba separados del banco de estudio para que las comprobaciones sean reproducibles incluso antes de que el extractor termine.

| Qué comprobar | Resultado esperado |
| --- | --- |
| Carga y validación | Un archivo ausente, un registro inválido y un identificador repetido entre capítulos no inflan el recuento ni impiden usar los demás registros válidos. |
| Umbral de inicio | Con 39 preguntas válidas se ven el total y el mínimo, y el botón está deshabilitado. Con 40 se puede empezar. Con más de 40, el intento sigue teniendo exactamente 40 identificadores únicos. |
| Barajado y navegación | Con una secuencia aleatoria controlada, verifica que cambian las posiciones y se conservan las cinco opciones. Al cambiar una selección y volver a la pregunta, persisten el orden y la última respuesta. |
| Corrección por identificador | Mueve la opción correcta a otra posición mediante el barajado, selecciónala y comprueba que cuenta como acierto. |
| Puntuación | Ejecuta todos los casos de la tabla de [AGENTS.md](AGENTS.md) y comprueba tanto la nota como el veredicto. |
| Revisión final | En un intento con aciertos, fallos y preguntas en blanco se distinguen los tres estados. Los fallos y las omitidas muestran el texto correcto y la página de la respuesta, incluso cuando difiere de la página del enunciado. |

Antes de entregar, abre la aplicación mediante el servidor local y completa un simulacro desde la interfaz. Comprueba la navegación y la revisión final en un ancho móvil y en escritorio. Actualiza el README con los pasos verificados para abrir la web y ejecutar las pruebas, e indica en la entrega qué comprobaciones has ejecutado y su resultado.
