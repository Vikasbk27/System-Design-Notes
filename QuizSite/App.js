// System Design Flashcards: active recall + Leitner-style spaced repetition.
// Progress is kept in localStorage, keyed by card id (e.g. "L03Q05").

const STORAGE_KEY = "systemDesignFlashcards.v1";
const NOTES_BASE_URL = "https://github.com/Vikasbk27/System-Design-Notes/blob/main/";
const DAY_MS = 24 * 60 * 60 * 1000;
// Days until a card is shown again after "Got it", indexed by its new box (1..5).
const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 16, 35];
const MAX_BOX = 5;
const BOX_COLORS = ["#c9ced8", "#c62828", "#e08a1e", "#d8c230", "#5aa469", "#1a7f37"];

const allCards = window.quizData || [];
let progress = loadProgress();
let sessionQueue = [];
let sessionResults = { gotIt: 0, hard: 0, missed: 0 };
let sessionTotal = 0;
let currentCard = null;
let answerShown = false;

const byId = (elementId) => document.getElementById(elementId);

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function cardState(cardId) {
  return progress[cardId] || { box: 0, dueAt: 0, missedCount: 0, seenCount: 0 };
}

function isDue(cardId) {
  return cardState(cardId).dueAt <= Date.now();
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}

// Enough Markdown for the notes: `code`, **bold**, *italic*.
function renderInlineMarkdown(text) {
  const codeParts = [];
  let html = escapeHtml(text).replace(/`([^`]+)`/g, (match, code) => {
    codeParts.push(code);
    return `\u0000${codeParts.length - 1}\u0000`;
  });
  html = html.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>");
  return html.replace(/\u0000(\d+)\u0000/g, (match, index) => `<code>${codeParts[Number(index)]}</code>`);
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function lessonsInData() {
  const lessons = new Map();
  allCards.forEach((card) => {
    if (!lessons.has(card.lesson)) lessons.set(card.lesson, { title: card.lessonTitle, count: 0 });
    lessons.get(card.lesson).count++;
  });
  return [...lessons.entries()].sort((a, b) => a[0] - b[0]);
}

function selectedLessons() {
  return [...document.querySelectorAll("#lessonList input:checked")].map((input) => Number(input.value));
}

function selectedMode() {
  return document.querySelector("input[name=mode]:checked").value;
}

function cardsForSelection() {
  const lessons = new Set(selectedLessons());
  const mode = selectedMode();
  return allCards.filter((card) => {
    if (!lessons.has(card.lesson)) return false;
    if (mode === "due") return isDue(card.id);
    if (mode === "weak") return cardState(card.id).missedCount > 0;
    return true;
  });
}

function renderLessonList() {
  const container = byId("lessonList");
  container.innerHTML = "";
  lessonsInData().forEach(([lessonNumber, info]) => {
    const dueCount = allCards.filter((c) => c.lesson === lessonNumber && isDue(c.id)).length;
    const label = document.createElement("label");
    label.className = "lessonItem";
    label.innerHTML = `<input type="checkbox" value="${lessonNumber}" checked>
      <span><b>Lesson ${lessonNumber}</b> ${escapeHtml(info.title)}
      <small>${info.count} cards · ${dueCount} due</small></span>`;
    container.appendChild(label);
  });
  container.addEventListener("change", updateStartInfo);
}

function updateStartInfo() {
  const count = cardsForSelection().length;
  byId("startInfo").textContent = count ? `${count} card${count === 1 ? "" : "s"} ready` : "Nothing to review with these settings 🎉";
  byId("startButton").disabled = count === 0;
}

function renderStats() {
  const seen = allCards.filter((c) => cardState(c.id).seenCount > 0).length;
  const mastered = allCards.filter((c) => cardState(c.id).box >= 4).length;
  const due = allCards.filter((c) => isDue(c.id)).length;
  const boxCounts = Array(MAX_BOX + 1).fill(0);
  allCards.forEach((c) => boxCounts[cardState(c.id).box]++);
  const total = allCards.length || 1;
  const bar = boxCounts
    .map((count, box) => (count ? `<div title="Box ${box}: ${count}" style="width:${(count / total) * 100}%;background:${BOX_COLORS[box]}"></div>` : ""))
    .join("");
  byId("statsArea").innerHTML = `
    <div class="statBox"><b>${allCards.length}</b><span>cards in total</span></div>
    <div class="statBox"><b>${seen}</b><span>seen at least once</span></div>
    <div class="statBox"><b>${due}</b><span>due now</span></div>
    <div class="statBox"><b>${mastered}</b><span>well learned (box 4+)</span></div>
    <div style="grid-column:1/-1"><div class="boxBar">${bar}</div>
    <span class="muted" style="font-size:.82rem">Grey = new · red → green = box 1 → 5 (longer gaps as you master a card)</span></div>`;
}

function showPanel(panelId) {
  ["setupPanel", "cardPanel", "donePanel"].forEach((id) => byId(id).classList.toggle("hidden", id !== panelId));
}

function startSession() {
  sessionQueue = shuffle(cardsForSelection());
  if (!sessionQueue.length) return;
  sessionTotal = sessionQueue.length;
  sessionResults = { gotIt: 0, hard: 0, missed: 0 };
  showPanel("cardPanel");
  nextCard();
}

function nextCard() {
  if (!sessionQueue.length) return finishSession();
  currentCard = sessionQueue.shift();
  answerShown = false;
  byId("lessonTag").textContent = `Lesson ${currentCard.lesson} · ${currentCard.lessonTitle}`;
  byId("questionText").innerHTML = renderInlineMarkdown(currentCard.question);
  byId("answerText").innerHTML = renderInlineMarkdown(currentCard.answer);
  byId("notesLink").href = NOTES_BASE_URL + currentCard.notesFile;
  byId("answerBlock").classList.add("hidden");
  byId("gradeRow").classList.add("hidden");
  byId("revealRow").classList.remove("hidden");
  byId("recallHint").classList.remove("hidden");
  const done = sessionTotal - sessionQueue.length - 1;
  byId("cardCounter").textContent = `Card ${done + 1} of ${sessionTotal}${sessionQueue.length ? "" : " (last one)"}`;
  byId("progressFill").style.width = `${(done / sessionTotal) * 100}%`;
  byId("flashCard").focus();
}

function revealAnswer() {
  if (!currentCard || answerShown) return;
  answerShown = true;
  byId("answerBlock").classList.remove("hidden");
  byId("revealRow").classList.add("hidden");
  byId("recallHint").classList.add("hidden");
  byId("gradeRow").classList.remove("hidden");
}

function gradeCard(grade) {
  if (!currentCard || !answerShown) return;
  const state = cardState(currentCard.id);
  state.seenCount++;
  if (grade === "gotIt") {
    state.box = Math.min(MAX_BOX, state.box + 1);
    state.dueAt = Date.now() + BOX_INTERVAL_DAYS[state.box] * DAY_MS;
  } else if (grade === "hard") {
    state.box = Math.max(1, state.box);
    state.dueAt = Date.now() + DAY_MS;
  } else {
    state.box = 1;
    state.missedCount++;
    state.dueAt = Date.now();
    // See it again later in this same session: retrieval right after a miss helps.
    sessionQueue.push(currentCard);
    sessionTotal++;
  }
  progress[currentCard.id] = state;
  saveProgress();
  sessionResults[grade]++;
  nextCard();
}

function finishSession() {
  currentCard = null;
  const { gotIt, hard, missed } = sessionResults;
  byId("sessionSummary").innerHTML = `
    <p>✅ Got it: <b>${gotIt}</b> &nbsp; 🟠 Hard: <b>${hard}</b> &nbsp; ❌ Missed: <b>${missed}</b></p>
    <p class="muted">Missed cards stay due until you get them right; "Hard" cards come back tomorrow; cards you know well come back after longer and longer gaps.
    Come back daily for the "Due today" set. A few minutes a day beats one long session.</p>`;
  showPanel("donePanel");
}

function backToStart() {
  renderLessonList();
  renderStats();
  updateStartInfo();
  showPanel("setupPanel");
}

function setAllLessons(checked) {
  document.querySelectorAll("#lessonList input").forEach((input) => (input.checked = checked));
  updateStartInfo();
}

function resetProgress() {
  if (!confirm("Reset all flashcard progress in this browser?")) return;
  progress = {};
  saveProgress();
  backToStart();
}

function handleKey(event) {
  if (byId("cardPanel").classList.contains("hidden")) return;
  if (event.code === "Space" || event.key === "Enter") {
    event.preventDefault();
    revealAnswer();
  } else if (answerShown && event.key === "1") gradeCard("missed");
  else if (answerShown && event.key === "2") gradeCard("hard");
  else if (answerShown && event.key === "3") gradeCard("gotIt");
}

function init() {
  if (!allCards.length) {
    byId("setupPanel").innerHTML = "<p>No questions found. Run <code>python3 Scripts/BuildQuiz.py</code> to generate <code>Questions.js</code>.</p>";
    return;
  }
  byId("startButton").addEventListener("click", startSession);
  byId("revealButton").addEventListener("click", revealAnswer);
  byId("flashCard").addEventListener("click", revealAnswer);
  byId("missedButton").addEventListener("click", () => gradeCard("missed"));
  byId("hardButton").addEventListener("click", () => gradeCard("hard"));
  byId("gotItButton").addEventListener("click", () => gradeCard("gotIt"));
  byId("quitButton").addEventListener("click", finishSession);
  byId("backButton").addEventListener("click", backToStart);
  byId("selectAllButton").addEventListener("click", () => setAllLessons(true));
  byId("selectNoneButton").addEventListener("click", () => setAllLessons(false));
  byId("resetButton").addEventListener("click", resetProgress);
  document.querySelectorAll("input[name=mode]").forEach((input) => input.addEventListener("change", updateStartInfo));
  document.addEventListener("keydown", handleKey);
  backToStart();
}

init();
