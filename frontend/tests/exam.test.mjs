import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EXAM_SIZE, getBankAvailability, goToQuestion, gradeAttempt, loadBank, selectAnswer, startAttempt,
} from "../exam.mjs";
import { makeQuestion, makeQuestions } from "./fixtures.mjs";

function chapterResponse(records) {
  return { ok: true, json: async () => records };
}

test("carga los ocho capítulos y conserva las preguntas válidas ante errores y duplicados", async () => {
  const requested = [];
  const firstChapter = makeQuestions(20);
  const secondChapter = Array.from({ length: 20 }, (_, index) => makeQuestion(index + 21, 2));
  const records = {
    1: chapterResponse([...firstChapter, { ...makeQuestion(41), pagina_respuesta: 0 }]),
    2: chapterResponse([...secondChapter, makeQuestion(1, 2)]),
    4: { ok: true, json: JSON.parse.bind(null, "[") },
    5: chapterResponse({ preguntas: [] }),
    6: chapterResponse([]),
    7: chapterResponse([]),
    8: chapterResponse([]),
  };

  const { questions, issues } = await loadBank(async (url) => {
    const match = url.pathname.match(/\/banco_de_preguntas\/roboetica\/capitulo_(\d)\/preguntas\.json$/);
    assert.ok(match, `Ruta del banco inesperada: ${url}`);
    const chapter = Number(match[1]);
    requested.push(chapter);
    return records[chapter] ?? { ok: false };
  });

  assert.deepEqual(requested, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(issues, [
    { chapter: 3, problem: "archivo inaccesible" },
    { chapter: 4, problem: "JSON ilegible" },
    { chapter: 5, problem: "formato inválido" },
  ]);
  assert.deepEqual(questions, [...firstChapter, ...secondChapter]);
  assert.ok(startAttempt(questions));
});

test("valida todos los campos del formato antes de contar las preguntas", async () => {
  const valid = makeQuestion(1);
  const options = valid.opciones;
  const invalidFields = [
    { id: "  " },
    { id: 2 },
    { capitulo: 2 },
    { capitulo: "1" },
    { enunciado: "\n" },
    { opciones: {} },
    { opciones: options.slice(1) },
    { opciones: [...options, { id: "6", texto: "Sexta opción" }] },
    { opciones: [null, ...options.slice(1)] },
    { opciones: [{ ...options[0], id: " " }, ...options.slice(1)] },
    { opciones: [{ ...options[0], texto: " " }, ...options.slice(1)] },
    { opciones: [{ ...options[0], id: options[1].id }, ...options.slice(1)], opcion_correcta_id: options[1].id },
    { opciones: [{ ...options[0], texto: ` ${options[1].texto} ` }, ...options.slice(1)] },
    { opcion_correcta_id: "opcion-6" },
    { pagina_enunciado: -1 },
    { pagina_enunciado: "3" },
    { pagina_respuesta: 1.5 },
    { pagina_respuesta: 0 },
  ];
  const records = [null, ...invalidFields.map((fields, index) => ({
    ...valid,
    id: `invalida-${index}`,
    ...fields,
  })), valid];

  const { questions } = await loadBank(async (url) => chapterResponse(
    url.pathname.endsWith("/capitulo_1/preguntas.json") ? records : [],
  ));
  assert.deepEqual(questions, [valid]);
});

test("con 39 preguntas se indica el umbral y se impide comenzar", () => {
  const questions = makeQuestions(39);
  assert.deepEqual(getBankAvailability(questions), { available: 39, minimum: 40, canStart: false });
  assert.equal(startAttempt(questions), null);
});

test("con 40 o más preguntas se seleccionan 40 identificadores únicos", () => {
  for (const count of [40, 55]) {
    const questions = makeQuestions(count);
    assert.deepEqual(getBankAvailability(questions), { available: count, minimum: 40, canStart: true });
    const attempt = startAttempt(questions, () => .5);
    assert.equal(attempt.questions.length, 40);
    const ids = new Set(attempt.questions.map(({ id }) => id));
    assert.equal(ids.size, 40);
    assert.ok([...ids].every((id) => questions.some((question) => question.id === id)));
  }
});

test("el barajado cambia las posiciones y la navegación conserva el orden y la última selección", () => {
  const questions = makeQuestions(40);
  const original = structuredClone(questions);
  const attempt = startAttempt(questions, () => 0);
  const order = structuredClone(attempt.questions);

  assert.deepEqual(questions, original);
  assert.notEqual(order[0].id, original[0].id);
  for (const question of order) {
    const before = original.find(({ id }) => id === question.id);
    assert.notEqual(question.opciones[0].id, before.opciones[0].id);
    assert.deepEqual(new Set(question.opciones), new Set(before.opciones));
  }

  const first = attempt.questions[0];
  selectAnswer(attempt, first.opciones[0].id);
  selectAnswer(attempt, first.opcion_correcta_id);
  goToQuestion(attempt, 1);
  goToQuestion(attempt, 0);
  assert.deepEqual(attempt.questions, order);
  assert.deepEqual([...attempt.answers], [[first.id, first.opcion_correcta_id]]);
  assert.equal(gradeAttempt(attempt).review[0].status, "correct");

  selectAnswer(attempt, null);
  assert.equal(attempt.answers.size, 0);
  assert.equal(gradeAttempt(attempt).review[0].status, "blank");
});

const scoreCases = [
  { correct: 20, incorrect: 1, blank: 19, score: 5, passed: true },
  { correct: 20, incorrect: 2, blank: 18, score: 5, passed: true },
  { correct: 20, incorrect: 3, blank: 17, score: 4.75, passed: false },
  { correct: 0, incorrect: 40, blank: 0, score: 0, passed: false },
  { correct: 0, incorrect: 0, blank: 40, score: 0, passed: false },
  { correct: 40, incorrect: 0, blank: 0, score: 10, passed: true },
];

for (const expected of scoreCases) {
  const { correct, incorrect, blank } = expected;
  test(`puntúa ${correct} aciertos, ${incorrect} fallos y ${blank} en blanco`, () => {
    const attempt = startAttempt(makeQuestions(EXAM_SIZE), () => 0);
    for (let index = 0; index < correct + incorrect; index++) {
      goToQuestion(attempt, index);
      selectAnswer(attempt, index < correct ? "opcion-1" : "opcion-2");
    }
    const { review, ...result } = gradeAttempt(attempt);
    assert.deepEqual(result, expected);
    assert.equal(review.length, EXAM_SIZE);
  });
}

test("la revisión distingue los tres estados y conserva el texto y la página de la solución", () => {
  const attempt = startAttempt(makeQuestions(EXAM_SIZE), () => 0);
  selectAnswer(attempt, "opcion-1");
  goToQuestion(attempt, 1);
  selectAnswer(attempt, "opcion-3");

  const [correct, incorrect, blank] = gradeAttempt(attempt).review;
  assert.equal(correct.status, "correct");
  assert.equal(incorrect.status, "incorrect");
  assert.equal(incorrect.selectedOption.texto, "Opción 3 de la pregunta 3");
  assert.equal(incorrect.correctOption.texto, "Opción 1 de la pregunta 3");
  assert.equal(incorrect.question.pagina_respuesta, 63);
  assert.notEqual(incorrect.question.pagina_respuesta, incorrect.question.pagina_enunciado);
  assert.equal(blank.status, "blank");
  assert.equal(blank.selectedOption, undefined);
  assert.equal(blank.correctOption.texto, "Opción 1 de la pregunta 4");
  assert.equal(blank.question.pagina_respuesta, 64);
  assert.notEqual(blank.question.pagina_respuesta, blank.question.pagina_enunciado);
});
