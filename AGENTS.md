# AGENTS.md

## Temario

El material de estudio se guarda en `fuentes_de_conocimiento/`, en la raíz del proyecto. Este directorio es local y está excluido de Git mediante `.gitignore`.

El banco de roboética cubre por ahora los capítulos 1 a 8 del manual. El alcance de la extracción y el formato JSON compartido se detallan en [EXTRACTOR.md](EXTRACTOR.md).

## Tecnología y banco de preguntas

- Utilizar solo HTML, CSS y JavaScript puro.
- Organizar el banco por fuente y por capítulo o bloque, con un archivo JSON por capítulo. Por ejemplo, guardar el capítulo 1 en `banco_de_preguntas/roboetica/capitulo_1/preguntas.json`.

## Simulacro

- Seleccionar al azar 40 preguntas distintas de entre las válidas del banco. Si hay menos de 40 preguntas válidas y distintas, mostrar cuántas hay y cuántas se necesitan, y dejar el inicio deshabilitado.
- Barajar las cinco opciones de cada pregunta al iniciar el examen. Mantener el orden de las preguntas y sus opciones durante el intento, incluso al volver a una pregunta o cambiar la respuesta.
- Permitir una sola opción marcada por pregunta y dejar preguntas en blanco. Corregir la opción marcada al finalizar usando su identificador.
- Al finalizar, mostrar la nota sobre 10, el resultado de aprobado o suspenso y el estado de cada pregunta (acertada, fallada o en blanco). Para preguntas falladas o en blanco, mostrar la opción correcta y la página del PDF que la justifica.

## Puntuación

Restar un acierto por cada grupo completo de tres fallos. Las preguntas en blanco no puntúan ni penalizan. Para obtener la nota sobre 10, aplicar esta fórmula y redondear el resultado a dos decimales. El aprobado se decide con la nota redondeada y requiere al menos 5,00.

```text
aciertos_netos = max(0, aciertos - floor(fallos / 3))
nota_sobre_10 = aciertos_netos × 10 / 40
```

| Aciertos | Fallos | En blanco | Nota | Resultado |
| ---: | ---: | ---: | ---: | --- |
| 20 | 1 | 19 | 5,00 | Aprobado |
| 20 | 2 | 18 | 5,00 | Aprobado |
| 20 | 3 | 17 | 4,75 | Suspenso |
| 0 | 40 | 0 | 0,00 | Suspenso |
| 0 | 0 | 40 | 0,00 | Suspenso |
| 40 | 0 | 0 | 10,00 | Aprobado |

## Comprobaciones de la aplicación

- Con 39 preguntas válidas y distintas, comprobar que el simulacro no puede iniciarse y que se muestran las cantidades. Con un banco de al menos 40, comprobar que se seleccionan 40 sin repetir.
- Cambiar una respuesta y volver a la pregunta. Comprobar que se conserva el orden de las opciones, se mantiene una sola selección y se corrige la última opción marcada por su identificador.
- Comprobar los casos de puntuación de la tabla y que, al finalizar, las preguntas falladas y en blanco muestran la solución y su página.
