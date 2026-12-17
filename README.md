# Do-the-damn-exam

Aplicación web adaptable para practicar roboética con simulacros de 40 preguntas y consultar las soluciones al finalizar.

## Preparar el material

1. Coloca el manual PDF en `fuentes_de_conocimiento/roboetica/`. Git ignora ese directorio.
2. Genera el banco siguiendo [EXTRACTOR.md](EXTRACTOR.md). Guarda cada capítulo en un archivo `banco_de_preguntas/roboetica/capitulo_N/preguntas.json`, donde `N` es el número del capítulo.

## Abrir la web en local

Ejecuta este comando desde la raíz del proyecto para servir la web y el banco de preguntas.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [el simulacro en el navegador](http://127.0.0.1:8000/frontend/).

La web habilita el inicio al cargar al menos 40 preguntas válidas y distintas. Lee los archivos JSON por HTTP. El PDF se usa para consultar las páginas indicadas en la revisión.

## Ejecutar las pruebas

Desde la raíz del proyecto, ejecuta las pruebas con Node.js 22.

```sh
node frontend/tests/exam.test.mjs
```

Las pruebas usan datos ficticios de `frontend/tests/fixtures.mjs` y cubren la carga, el mínimo de 40 preguntas, el barajado, los cambios de respuesta, la puntuación y la revisión. Pueden ejecutarse con el banco vacío y sin iniciar el servidor.
