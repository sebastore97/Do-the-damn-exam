export function makeQuestion(number, chapter = 1) {
  return {
    id: `prueba-${number}`,
    capitulo: chapter,
    enunciado: `Enunciado de prueba ${number}`,
    opciones: Array.from({ length: 5 }, (_, index) => ({
      id: `opcion-${index + 1}`,
      texto: `Opción ${index + 1} de la pregunta ${number}`,
    })),
    opcion_correcta_id: "opcion-1",
    pagina_enunciado: 10 + number,
    pagina_respuesta: 60 + number,
  };
}

export function makeQuestions(count) {
  return Array.from({ length: count }, (_, index) => makeQuestion(index + 1));
}
