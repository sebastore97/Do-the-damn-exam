export const EXAM_SIZE = 40;

const CHAPTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const BANK_URL = new URL("../banco_de_preguntas/roboetica/", import.meta.url);

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPage(value) {
  return Number.isInteger(value) && value > 0;
}

function isValidQuestion(question, chapter) {
  if (
    !question || !isText(question.id) || question.capitulo !== chapter ||
    !isText(question.enunciado) || !isText(question.opcion_correcta_id) ||
    !isPage(question.pagina_enunciado) || !isPage(question.pagina_respuesta) ||
    !Array.isArray(question.opciones) || question.opciones.length !== 5
  ) {
    return false;
  }

  const ids = new Set();
  const texts = new Set();
  for (const option of question.opciones) {
    if (!option || !isText(option.id) || !isText(option.texto)) {
      return false;
    }
    ids.add(option.id);
    texts.add(option.texto.trim().replace(/\s+/g, " "));
  }

  return ids.size === 5 && texts.size === 5 && ids.has(question.opcion_correcta_id);
}

export async function loadBank(fetchFile = fetch) {
  const chapters = await Promise.all(CHAPTERS.map(async (chapter) => {
    try {
      const url = new URL(`capitulo_${chapter}/preguntas.json`, BANK_URL);
      const response = await fetchFile(url, { cache: "no-cache" });
      if (!response.ok) return { chapter, problem: "archivo inaccesible" };

      const records = await response.json();
      if (!Array.isArray(records)) return { chapter, problem: "formato inválido" };
      return { chapter, records };
    } catch (error) {
      return {
        chapter,
        problem: error instanceof SyntaxError ? "JSON ilegible" : "error de lectura",
      };
    }
  }));

  const questions = [];
  const issues = [];
  const ids = new Set();
  for (const { chapter, records, problem } of chapters) {
    if (problem) {
      issues.push({ chapter, problem });
      continue;
    }

    for (const question of records) {
      if (isValidQuestion(question, chapter) && !ids.has(question.id)) {
        ids.add(question.id);
        questions.push(question);
      }
    }
  }

  return { questions, issues };
}

export function getBankAvailability(questions) {
  return {
    available: questions.length,
    minimum: EXAM_SIZE,
    canStart: questions.length >= EXAM_SIZE,
  };
}

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function startAttempt(questions, random = Math.random) {
  if (!getBankAvailability(questions).canStart) return null;

  return {
    questions: shuffle(questions, random).slice(0, EXAM_SIZE).map((question) => ({
      ...question,
      opciones: shuffle(question.opciones, random),
    })),
    index: 0,
    answers: new Map(),
  };
}

export function goToQuestion(attempt, index) {
  if (Number.isInteger(index) && index >= 0 && index < attempt.questions.length) {
    attempt.index = index;
  }
}

export function selectAnswer(attempt, optionId) {
  const question = attempt.questions[attempt.index];
  if (optionId === null) {
    attempt.answers.delete(question.id);
  } else if (question.opciones.some((option) => option.id === optionId)) {
    attempt.answers.set(question.id, optionId);
  }
}

export function gradeAttempt(attempt) {
  let correct = 0;
  let incorrect = 0;

  const review = attempt.questions.map((question) => {
    const selectedId = attempt.answers.get(question.id);
    const selectedOption = question.opciones.find((option) => option.id === selectedId);
    const correctOption = question.opciones.find((option) => option.id === question.opcion_correcta_id);
    let status = "blank";

    if (selectedOption) {
      if (selectedOption.id === question.opcion_correcta_id) {
        correct++;
        status = "correct";
      } else {
        incorrect++;
        status = "incorrect";
      }
    }

    return { question, status, selectedOption, correctOption };
  });

  const netCorrect = Math.max(0, correct - Math.floor(incorrect / 3));
  const score = Number((netCorrect * 10 / EXAM_SIZE).toFixed(2));
  return {
    correct,
    incorrect,
    blank: attempt.questions.length - correct - incorrect,
    score,
    passed: score >= 5,
    review,
  };
}
