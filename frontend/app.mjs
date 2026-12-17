import {
  getBankAvailability, goToQuestion, gradeAttempt, loadBank, selectAnswer, startAttempt,
} from "./exam.mjs";

const byId = (id) => document.getElementById(id);

const screens = [byId("welcome"), byId("exam"), byId("results")];
const optionList = byId("options");
const questionGrid = byId("question-grid");
const startButton = byId("start");
const previousButton = byId("previous");
const nextButton = byId("next");
const clearButton = byId("clear-answer");
const finishDialog = byId("finish-dialog");
const gradeFormat = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const statusNames = { correct: "Acertada", incorrect: "Fallada", blank: "En blanco" };

let questions = [];
let attempt;

function showScreen(screenId, headingId) {
  for (const screen of screens) screen.hidden = screen.id !== screenId;
  window.scrollTo(0, 0);
  byId(headingId).focus({ preventScroll: true });
}

function showBank({ questions: bankQuestions, issues }) {
  questions = bankQuestions;
  const { available, minimum, canStart } = getBankAvailability(questions);

  byId("available").textContent = available;
  byId("available-label").textContent = available === 1 ? "pregunta válida" : "preguntas válidas";
  byId("bank-count").hidden = false;
  byId("bank-message").textContent = canStart
    ? `El simulacro incluirá ${minimum} preguntas al azar.`
    : `Se necesitan al menos ${minimum} para iniciar.`;
  startButton.disabled = !canStart;

  byId("issues-list").replaceChildren(...issues.map(({ chapter, problem }) => {
    const item = document.createElement("li");
    item.textContent = `Capítulo ${chapter} (${problem})`;
    return item;
  }));
  byId("bank-issues").hidden = issues.length === 0;
}

function updateProgress() {
  const answered = attempt.answers.size;
  const total = attempt.questions.length;
  byId("progress-label").textContent = `${answered} de ${total} respondidas`;
  byId("progress").max = total;
  byId("progress").value = answered;

  for (const [index, button] of Array.from(questionGrid.children).entries()) {
    const hasAnswer = attempt.answers.has(attempt.questions[index].id);
    const state = hasAnswer ? "respondida" : "en blanco";
    button.classList.toggle("answered", hasAnswer);
    button.setAttribute("aria-label", `Pregunta ${index + 1}, ${state}`);
    if (index === attempt.index) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  }
}

function renderQuestion() {
  const { index } = attempt;
  const question = attempt.questions[index];
  const selected = attempt.answers.get(question.id);
  byId("question-position").textContent = `Pregunta ${index + 1} de ${attempt.questions.length}`;
  byId("question-title").textContent = question.enunciado;

  optionList.replaceChildren(...question.opciones.map((option, position) => {
    const label = document.createElement("label");
    label.className = "option";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "answer";
    radio.value = option.id;
    radio.checked = option.id === selected;

    const letter = document.createElement("span");
    letter.className = "option-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.textContent = "ABCDE"[position];

    const text = document.createElement("span");
    text.textContent = option.texto;
    label.append(radio, letter, text);
    return label;
  }));

  previousButton.disabled = index === 0;
  nextButton.disabled = index === attempt.questions.length - 1;
  clearButton.disabled = selected === undefined;
  updateProgress();
}

function navigateTo(index) {
  goToQuestion(attempt, index);
  renderQuestion();
  byId("question-title").focus();
}

function startExam() {
  attempt = startAttempt(questions);
  if (!attempt) return;

  questionGrid.replaceChildren(...attempt.questions.map((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = index + 1;
    button.addEventListener("click", () => navigateTo(index));
    return button;
  }));
  renderQuestion();
  showScreen("exam", "question-title");
}

function addDetail(list, label, value) {
  const row = document.createElement("div");
  const term = document.createElement("dt");
  const detail = document.createElement("dd");
  term.textContent = label;
  detail.textContent = value;
  row.append(term, detail);
  list.append(row);
}

function renderReview({ question, status, selectedOption, correctOption }, index) {
  const card = document.createElement("li");
  card.className = "panel review-item";

  const header = document.createElement("div");
  header.className = "review-meta";
  const position = document.createElement("span");
  position.textContent = `Pregunta ${index + 1}`;
  const badge = document.createElement("span");
  badge.className = `badge ${status}`;
  badge.textContent = statusNames[status];
  header.append(position, badge);

  const title = document.createElement("h3");
  title.textContent = question.enunciado;
  card.append(header, title);

  if (status !== "correct") {
    const details = document.createElement("dl");
    details.className = "review-details";
    if (status === "incorrect") addDetail(details, "Marcaste", selectedOption.texto);
    addDetail(details, "Respuesta correcta", correctOption.texto);
    addDetail(details, "Página del PDF", question.pagina_respuesta);
    card.append(details);
  }

  return card;
}

function finishExam() {
  const result = gradeAttempt(attempt);
  byId("score").textContent = gradeFormat.format(result.score);
  const verdict = byId("verdict");
  verdict.textContent = result.passed ? "Aprobado" : "Suspenso";
  verdict.className = `badge ${result.passed ? "correct" : "incorrect"}`;
  byId("correct-total").textContent = result.correct;
  byId("incorrect-total").textContent = result.incorrect;
  byId("blank-total").textContent = result.blank;
  byId("review").replaceChildren(...result.review.map(renderReview));
  showScreen("results", "results-title");
}

startButton.addEventListener("click", startExam);
previousButton.addEventListener("click", () => navigateTo(attempt.index - 1));
nextButton.addEventListener("click", () => navigateTo(attempt.index + 1));

optionList.addEventListener("change", (event) => {
  selectAnswer(attempt, event.target.value);
  clearButton.disabled = false;
  updateProgress();
});

clearButton.addEventListener("click", () => {
  selectAnswer(attempt, null);
  optionList.querySelector(":checked").checked = false;
  optionList.querySelector("input").focus({ preventScroll: true });
  clearButton.disabled = true;
  updateProgress();
});

byId("finish").addEventListener("click", () => {
  const blank = attempt.questions.length - attempt.answers.size;
  let message = "Has respondido a todas las preguntas.";
  if (blank === 1) message = "Te queda 1 pregunta en blanco.";
  if (blank > 1) message = `Te quedan ${blank} preguntas en blanco.`;
  byId("finish-message").textContent = message;
  finishDialog.returnValue = "";
  finishDialog.showModal();
});

finishDialog.addEventListener("close", () => {
  if (finishDialog.returnValue === "finish") finishExam();
});

byId("restart").addEventListener("click", () => {
  attempt = null;
  showScreen("welcome", "welcome-title");
});

showBank(await loadBank());
