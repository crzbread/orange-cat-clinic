// ============================================================
// 這個檔案在做什麼?
// 這是 CODEX 版「橘貓診所性格測驗」的主程式(前端 ES module)。
// 它負責三件事:
//   1. 渲染畫面(把資料變成 HTML 字串塞進 #app 區塊)
//   2. 管理狀態(目前在哪一頁、第幾題、使用者選了什麼答案)
//   3. 處理互動(點按鈕、切換語言、複製結果)
// 整體流程:landing(首頁)→ quiz(答題)→ result(結果報告)。
// 資料來自 data.generated.js,計分邏輯在 scoring.js。
// 注意:本檔不直接改 DOM 屬性逐項更新,而是「整段重畫」HTML。
// ============================================================

// 匯入題庫資料(題目、選項、各語系文案)與計分函式
import { quizData } from "./data.generated.js";
import { scoreAnswers } from "./scoring.js";

// 全域狀態物件:整個 App 的「目前狀況」都記在這裡,改完狀態再呼叫 render() 重畫
const state = {
  locale: resolveLocale(),
  screen: "landing",
  currentQuestion: 0,
  answers: {},
  copied: false
};

// 先抓好兩個會一直用到的 DOM 元素:主畫面容器、語言下拉選單
const app = document.querySelector("#app");
const languageSelect = document.querySelector("#languageSelect");

// 決定要用哪一種語言(locale)。
// 優先順序:網址 ?lang= > 上次存的設定 > 瀏覽器語言 > 預設語言。
// 用 find 取第一個「題庫有支援」的語系,避免拿到無效值。
function resolveLocale() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get("lang");
  const fromStorage = window.localStorage.getItem("orange-cat-locale");
  const browser = navigator.language?.toLowerCase().startsWith("zh") ? "zh-Hant" : "en";
  return [fromUrl, fromStorage, browser, quizData.defaultLocale].find((locale) => quizData.locales.includes(locale));
}

// 從多語系物件取出「目前語言」的文字;若該語言沒有就退回預設語言,再不行就空字串。
// 例如 value = { "zh-Hant": "你好", "en": "Hi" },會依 state.locale 取對應字串。
function localized(value) {
  return value?.[state.locale] ?? value?.[quizData.defaultLocale] ?? "";
}

// 把字串中的特殊字元轉成 HTML 跳脫字元,避免使用者或資料內容被當成 HTML 標籤執行(防 XSS)。
// 因為本檔是用字串拼 innerHTML,所有要顯示的文字都得先經過這道處理。
function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// 常用組合技:先取出目前語言的文字,再做 HTML 跳脫。拼 HTML 時最常呼叫這個。
function html(value) {
  return escapeHtml(localized(value));
}

// 簡易字串樣板替換:把模板裡的 {key} 換成 values 物件對應的值。
// 例如 format("第 {current}/{total} 題", { current: 2, total: 8 }) → "第 2/8 題"。
// 找不到對應的 key 就換成空字串。
function format(template, values) {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => values[key] ?? "");
}

// 切換語言:更新狀態、存進 localStorage(下次記得)、同步更新網址的 ?lang= 參數,最後重畫整個畫面。
// 用 history.replaceState 改網址但不會新增瀏覽紀錄(不會在上一頁堆一筆)。
function setLocale(locale) {
  state.locale = locale;
  window.localStorage.setItem("orange-cat-locale", locale);
  const params = new URLSearchParams(window.location.search);
  params.set("lang", locale);
  window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
  render();
}

// 更新「#app 以外」的頁面文字,讓 <html lang>、頁面標題、SEO 描述、語言選單標籤都跟著語言走。
// 最後把所有帶 data-i18n 屬性的元素,依其 key 換成對應語言文字(這些是靜態版面上的標籤)。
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

// 重畫語言下拉選單的選項;目前語言那一個會自動加上 selected(顯示為已選中)。
function renderLanguageSelect() {
  languageSelect.innerHTML = quizData.locales
    .map((locale) => {
      const label = locale === "zh-Hant" ? "繁體中文" : "English";
      return `<option value="${locale}" ${locale === state.locale ? "selected" : ""}>${label}</option>`;
    })
    .join("");
}

// 主渲染函式:整個 App 的「畫面總開關」。
// 每次狀態改變後都呼叫它,依目前 state.screen 決定要畫哪一頁。
// 畫完後把焦點移到 app 容器(方便鍵盤/無障礙操作),preventScroll 避免頁面亂跳。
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

// 畫「首頁(landing)」:標題、簡介、開始按鈕,右側是橘貓主考官面板。
// 純粹組一段 HTML 字串塞進 #app;真正的事件處理在底部的全域 click 監聽器。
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

// 畫「答題頁(quiz)」:顯示進度條、題目、各選項按鈕,以及上一題/下一題按鈕。
function renderQuestion() {
  // 取出目前這一題、使用者先前選過的答案,並算出進度(current 是給人看的第幾題,從 1 起算)
  const question = quizData.questions[state.currentQuestion];
  const selected = state.answers[question.id];
  const current = state.currentQuestion + 1;
  const total = quizData.questions.length;
  const progress = Math.round((current / total) * 100);

  // 下面用樣板字串組出整個答題頁的 HTML,再一次塞進 app。其中:
  //   ‧ .options:把這一題所有選項逐一變成按鈕,已選的那個會加上 selected 樣式與 aria-checked
  //   ‧ .nav-row:第一題時「上一題」停用;最後一題時「下一題」文案會變成「看結果」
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

// 畫「結果頁(result)」:把使用者的答案丟給計分函式,拿到人格結果與各維度分數,組成診斷報告。
function renderResult() {
  // scoreAnswers 會回傳 { result(人格類型內容), traits(各維度偏向), scores(各維度左右得分) }
  const scored = scoreAnswers(quizData, state.answers);
  const result = scored.result;

  // 下面用樣板字串組出整個結果頁的 HTML。其中:
  //   ‧ .score-panel:逐一列出每個人格維度的左右得分,以及最後偏向哪一邊(picked)及其特質說明
  //   ‧ .copy-fallback:隱藏的備援文字框,瀏覽器不支援自動複製時改用它讓使用者手動選取(見 showCopyFallback)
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

// 產生結果報告中的單一區塊(例如「症狀」「隱藏優勢」等)。
// 若內容是陣列就畫成清單 <ul>,否則畫成一段 <p>。className 可額外加樣式(例如主考官評語)。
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

// 使用者還沒選答案就想前進時,把「請先作答」的提示訊息顯示出來(原本是 hidden)。
function showIncompleteMessage() {
  const message = document.querySelector("#formMessage");
  if (message) {
    message.hidden = false;
  }
}

// 組出「要複製到剪貼簿」的純文字內容:用 copyTemplate 樣板,填入代碼、名稱、摘要、主考官評語。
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

// 按下「複製」時執行:嘗試用瀏覽器的 Clipboard API 自動把結果寫進剪貼簿。
// 成功就把按鈕文字改成「已複製」;若 API 不支援就丟錯,交給呼叫端改走備援方案。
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

// 自動複製失敗時的備援:把結果文字填進隱藏的 textarea、顯示出來、自動聚焦並全選,
// 讓使用者可以自己按 Ctrl/Cmd+C 複製,並把按鈕文字改成「複製失敗」提示。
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

// 語言下拉選單一改變,就切換語言並重畫整個畫面。
languageSelect.addEventListener("change", (event) => setLocale(event.target.value));

// 全域點擊監聽(事件委派):因為畫面是整段重畫的,按鈕會不斷被重建,
// 所以不在每顆按鈕上各別綁事件,而是統一在 document 上聽,再用 data-action 判斷該做什麼。
document.addEventListener("click", (event) => {
  // 從被點到的元素往上找最近、帶有 data-action 的按鈕;沒找到代表點到空白處,直接略過。
  const button = event.target.closest("[data-action]");
  if (!button) {
    return;
  }

  // 取出這顆按鈕代表的動作名稱,底下依動作分流處理
  const action = button.dataset.action;

  // 回首頁:阻止連結預設行為,切回 landing 並重畫
  if (action === "home") {
    event.preventDefault();
    state.screen = "landing";
    render();
  }

  // 開始測驗:切到 quiz 頁、回到第一題、清空先前答案
  if (action === "start") {
    state.screen = "quiz";
    state.currentQuestion = 0;
    state.answers = {};
    render();
  }

  // 選答案:把這一題的選項記到 state.answers,然後只重畫題目區(讓選中樣式立刻更新)
  if (action === "answer") {
    const question = quizData.questions[state.currentQuestion];
    state.answers[question.id] = button.dataset.option;
    renderQuestion();
    app.focus({ preventScroll: true });
  }

  // 上一題:只有不在第一題時才往回退
  if (action === "back" && state.currentQuestion > 0) {
    state.currentQuestion -= 1;
    renderQuestion();
    app.focus({ preventScroll: true });
  }

  // 下一題:先檢查本題有沒有作答,沒答就提示並擋住;
  // 若已經是最後一題,就切到結果頁;否則前進到下一題。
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

  // 複製結果:先試自動複製,失敗(.catch)就改顯示手動複製的備援文字框
  if (action === "copy") {
    copyResult().catch(() => {
      showCopyFallback();
    });
  }

  // 重新測驗:回到首頁並把題號、答案全部清空
  if (action === "restart") {
    state.screen = "landing";
    state.currentQuestion = 0;
    state.answers = {};
    render();
  }
});

// 程式進入點:第一次畫出畫面(預設是 landing 首頁)
render();
