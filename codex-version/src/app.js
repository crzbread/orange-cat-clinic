import { quizData } from "./data.generated.js";
import { scoreAnswers } from "./scoring.js";

const state = {
  locale: resolveLocale(),
  screen: "landing",
  currentQuestion: 0,
  answers: {},
  copied: false
};

const app = document.querySelector("#app");
const languageSelect = document.querySelector("#languageSelect");

function resolveLocale() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("lang");
  const fromStorage = window.localStorage.getItem("orange-cat-locale");
  const browser = navigator.language?.toLowerCase().startsWith("zh") ? "zh-Hant" : "en";
  return [fromUrl, fromStorage, browser, quizData.defaultLocale].find((locale) => quizData.locales.includes(locale));
}

function localized(value) {
  return value?.[state.locale] ?? value?.[quizData.defaultLocale] ?? "";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function html(value) {
  return escapeHtml(localized(value));
}

function format(template, values) {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => values[key] ?? "");
}

function setLocale(locale) {
  state.locale = locale;
  window.localStorage.setItem("orange-cat-locale", locale);
  const params = new URLSearchParams(window.location.search);
  params.set("lang", locale);
  window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  render();
}

function syncDocumentText() {
  document.documentElement.lang = state.locale;
  document.documentElement.dir = "ltr";
  document.title = localized(quizData.meta.title);
  document.querySelector("meta[name='description']").content = localized(quizData.meta.description);
  languageSelect.setAttribute("aria-label", localized(quizData.ui.languageLabel));
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = localized(quizData.ui[element.dataset.i18n]);
  });
}

function renderLanguageSelect() {
  languageSelect.innerHTML = quizData.locales
    .map((locale) => {
      const label = locale === "zh-Hant" ? "繁體中文" : "English";
      return `<option value="${locale}" ${locale === state.locale ? "selected" : ""}>${label}</option>`;
    })
    .join("");
}

function render() {
  state.copied = false;
  syncDocumentText();
  renderLanguageSelect();

  if (state.screen === "quiz") {
    renderQuestion();
  } else if (state.screen === "result") {
    renderResult();
  } else {
    renderLanding();
  }

  app.focus({ preventScroll: true });
}

function renderLanding() {
  app.innerHTML = `
    <section class="landing">
      <div class="hero-copy">
        <p class="eyebrow">${html(quizData.ui.landingEyebrow)}</p>
        <h1>${html(quizData.ui.landingTitle)}</h1>
        <p class="intro">${html(quizData.ui.landingIntro)}</p>
        <button class="primary-button" data-action="start">${html(quizData.ui.startButton)}</button>
      </div>
      <aside class="examiner-panel" aria-label="${html(quizData.ui.examinerTitle)}">
        <div class="clinic-stamp">FORM OC-16</div>
        <div class="examiner-cat" aria-hidden="true">
          <span class="examiner-ear left"></span>
          <span class="examiner-ear right"></span>
          <span class="examiner-eye"></span>
          <span class="examiner-eye"></span>
          <span class="examiner-mouth"></span>
        </div>
        <h2>${html(quizData.ui.examinerTitle)}</h2>
        <p>${html(quizData.ui.examinerLine)}</p>
      </aside>
    </section>
  `;
}

function renderQuestion() {
  const question = quizData.questions[state.currentQuestion];
  const selected = state.answers[question.id];
  const current = state.currentQuestion + 1;
  const total = quizData.questions.length;
  const progress = Math.round((current / total) * 100);

  app.innerHTML = `
    <section class="quiz-card">
      <div class="progress-row" aria-live="polite">
        <span>${escapeHtml(format(localized(quizData.ui.progressLabel), { current, total }))}</span>
        <span>${html(quizData.ui.progressNote)}</span>
      </div>
      <div class="progress-track" aria-hidden="true">
        <span style="width: ${progress}%"></span>
      </div>
      <h1>${html(question.text)}</h1>
      <div class="options" role="radiogroup" aria-label="${html(question.text)}">
        ${question.options
          .map(
            (option) => `
              <button class="option-button ${selected === option.id ? "selected" : ""}" role="radio" data-action="answer" data-option="${option.id}" aria-checked="${selected === option.id}">
                <span class="option-letter">${option.id.toUpperCase()}</span>
                <span>${html(option.text)}</span>
              </button>
            `
          )
          .join("")}
      </div>
      <p class="form-message" id="formMessage" role="status" hidden>${html(quizData.ui.incompleteMessage)}</p>
      <div class="nav-row">
        <button class="secondary-button" data-action="back" ${state.currentQuestion === 0 ? "disabled" : ""}>${html(quizData.ui.backButton)}</button>
        <button class="primary-button" data-action="next">${state.currentQuestion === total - 1 ? html(quizData.ui.resultButton) : html(quizData.ui.nextButton)}</button>
      </div>
    </section>
  `;
}

function renderResult() {
  const scored = scoreAnswers(quizData, state.answers);
  const result = scored.result;

  app.innerHTML = `
    <section class="result-layout">
      <div class="result-header">
        <p class="eyebrow">${html(quizData.ui.resultHeader)}</p>
        <h1><span>${escapeHtml(result.code)}</span>${html(result.name)}</h1>
        <p>${html(quizData.ui.resultSubhead)}</p>
      </div>
      <article class="diagnosis-report">
        <p class="summary">${html(result.summary)}</p>
        ${renderResultSection("symptoms", localized(result.symptoms))}
        ${renderResultSection("hiddenStrength", localized(result.hiddenStrength))}
        ${renderResultSection("mainRisk", localized(result.mainRisk))}
        ${renderResultSection("commonExcuses", localized(result.commonExcuses))}
        ${renderResultSection("workaround", localized(result.workaround))}
        ${renderResultSection("compatibility", localized(result.compatibility))}
        ${renderResultSection("examinerComment", localized(result.examinerComment), "examiner-note")}
      </article>
      <aside class="score-panel">
        <h2>${html(quizData.ui.scoreTitle)}</h2>
        ${quizData.dimensions
          .map((dimension) => {
            const picked = scored.traits[quizData.dimensions.indexOf(dimension)];
            const left = scored.scores[dimension.id][dimension.left];
            const right = scored.scores[dimension.id][dimension.right];
            return `
              <div class="score-line">
                <strong>${html(dimension.label)}</strong>
                <span>${dimension.left} ${left} / ${dimension.right} ${right}</span>
                <em>${escapeHtml(picked)} · ${html(dimension.traits[picked])}</em>
              </div>
            `;
          })
          .join("")}
      </aside>
      <div class="result-actions">
        <button class="primary-button" data-action="copy">${html(quizData.ui.copyButton)}</button>
        <button class="secondary-button" data-action="restart">${html(quizData.ui.restartButton)}</button>
      </div>
      <textarea class="copy-fallback" id="copyFallback" aria-label="${html(quizData.ui.copyButton)}" readonly hidden></textarea>
    </section>
  `;
}

function renderResultSection(key, value, className = "") {
  const title = html(quizData.ui[key]);
  if (Array.isArray(value)) {
    return `
      <section class="report-section ${className}">
        <h2>${title}</h2>
        <ul>${value.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      </section>
    `;
  }

  return `
    <section class="report-section ${className}">
      <h2>${title}</h2>
      <p>${escapeHtml(value)}</p>
    </section>
  `;
}

function showIncompleteMessage() {
  const message = document.querySelector("#formMessage");
  if (message) {
    message.hidden = false;
  }
}

function resultCopyText() {
  const scored = scoreAnswers(quizData, state.answers);
  const result = scored.result;
  return format(localized(quizData.ui.copyTemplate), {
    code: result.code,
    name: localized(result.name),
    summary: localized(result.summary),
    comment: localized(result.examinerComment)
  });
}

async function copyResult() {
  const text = resultCopyText();
  const fallback = document.querySelector("#copyFallback");

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
  } else {
    throw new Error("Clipboard API unavailable.");
  }
  const button = document.querySelector("[data-action='copy']");
  if (button) {
    button.textContent = localized(quizData.ui.copiedButton);
  }
  if (fallback) {
    fallback.value = "";
  }
}

function showCopyFallback() {
  const fallback = document.querySelector("#copyFallback");
  const button = document.querySelector("[data-action='copy']");
  if (!fallback || !button) {
    return;
  }
  fallback.value = resultCopyText();
  fallback.hidden = false;
  fallback.focus();
  fallback.select();
  button.textContent = localized(quizData.ui.copyFailed);
}

languageSelect.addEventListener("change", (event) => setLocale(event.target.value));

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) {
    return;
  }

  const action = button.dataset.action;

  if (action === "home") {
    event.preventDefault();
    state.screen = "landing";
    render();
  }

  if (action === "start") {
    state.screen = "quiz";
    state.currentQuestion = 0;
    state.answers = {};
    render();
  }

  if (action === "answer") {
    const question = quizData.questions[state.currentQuestion];
    state.answers[question.id] = button.dataset.option;
    renderQuestion();
    app.focus({ preventScroll: true });
  }

  if (action === "back" && state.currentQuestion > 0) {
    state.currentQuestion -= 1;
    renderQuestion();
    app.focus({ preventScroll: true });
  }

  if (action === "next") {
    const question = quizData.questions[state.currentQuestion];
    if (!state.answers[question.id]) {
      showIncompleteMessage();
      return;
    }
    if (state.currentQuestion === quizData.questions.length - 1) {
      state.screen = "result";
      render();
      return;
    }
    state.currentQuestion += 1;
    renderQuestion();
    app.focus({ preventScroll: true });
  }

  if (action === "copy") {
    copyResult().catch(() => {
      showCopyFallback();
    });
  }

  if (action === "restart") {
    state.screen = "landing";
    state.currentQuestion = 0;
    state.answers = {};
    render();
  }
});

render();
