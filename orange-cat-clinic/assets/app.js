/* =================================================================
   Orange Cat Personality Clinic — app.js
   Vanilla JS. Reads window.CLINIC_DATA (produced by tools/build.js).
   No hardcoded human-facing zh/en copy lives here; every visible
   string comes from CLINIC_DATA in the current language.
   ================================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------------
     0. Defensive load check
     --------------------------------------------------------------- */
  var DATA = (typeof window !== "undefined") ? window.CLINIC_DATA : null;

  if (!DATA || !DATA.config || !DATA.ui || !DATA.questions || !DATA.results) {
    showFatal();
    return;
  }

  var CONFIG    = DATA.config;
  var UI        = DATA.ui;
  var QUESTIONS = DATA.questions;
  var RESULTS   = DATA.results;
  var AXES      = CONFIG.axes; // ordered: engine, battery, navigation, containment

  /* ---------------------------------------------------------------
     1. State
     --------------------------------------------------------------- */
  var LANG_KEY = "clinic_lang";
  var lang = readLang();           // "zh" | "en"
  var current = 0;                 // current question index
  var answers = new Array(QUESTIONS.length).fill(null); // index of chosen option per question

  /* DOM handles */
  var views = {
    intro:  byId("view-intro"),
    quiz:   byId("view-quiz"),
    result: byId("view-result"),
    error:  byId("view-error")
  };

  /* ---------------------------------------------------------------
     2. Helpers
     --------------------------------------------------------------- */
  function byId(id) { return document.getElementById(id); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Pick the current-language string from a {zh,en} object. */
  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] != null ? obj[lang] : (obj.zh != null ? obj.zh : "");
  }

  /* Resolve a UI key (returns {zh,en} object) -> current-language string. */
  function ui(key) { return t(UI[key]); }

  function readLang() {
    var saved;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) { saved = null; }
    return (saved === "en" || saved === "zh") ? saved : "zh";
  }
  function saveLang(v) {
    try { localStorage.setItem(LANG_KEY, v); } catch (e) { /* ignore */ }
  }

  function showFatal() {
    // Hide all real views, show error with a friendly, build-aware message.
    var err = byId("view-error");
    ["view-intro", "view-quiz", "view-result"].forEach(function (id) {
      var el = byId(id); if (el) el.hidden = true;
    });
    if (err) {
      err.hidden = false;
      var msg = byId("error-msg");
      if (msg) {
        msg.textContent =
          "Diagnosis data not found. Please run the build first: `node tools/build.js`. " +
          "（找不到診斷資料，請先執行 node tools/build.js 建置。）";
      }
    }
  }

  /* ---------------------------------------------------------------
     3. View switching
     --------------------------------------------------------------- */
  function showView(name) {
    Object.keys(views).forEach(function (k) {
      if (views[k]) views[k].hidden = (k !== name);
    });
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------------
     4. Static UI text binding (data-ui attributes)
        Re-run on every language change so all chrome stays in sync.
     --------------------------------------------------------------- */
  function applyStaticUI() {
    // document language attribute for a11y
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "zh-Hant");

    $all("[data-ui]").forEach(function (el) {
      el.textContent = ui(el.getAttribute("data-ui"));
    });

    // Language pill pressed-state
    $all(".pill[data-lang]").forEach(function (p) {
      p.setAttribute("aria-pressed", String(p.getAttribute("data-lang") === lang));
    });
  }

  /* ---------------------------------------------------------------
     5. Quiz rendering
     --------------------------------------------------------------- */
  function renderQuestion() {
    var total = QUESTIONS.length;
    var q = QUESTIONS[current];

    // Progress text: replace {n} and {total}
    var progress = ui("question_progress")
      .replace("{n}", String(current + 1))
      .replace("{total}", String(total));
    byId("progress-text").textContent = progress;

    // Progress bar
    var pct = Math.round(((current + 1) / total) * 100);
    var fill = byId("progress-fill");
    fill.style.width = pct + "%";
    var bar = $(".progressbar");
    if (bar) bar.setAttribute("aria-valuenow", String(pct));

    // Question text
    byId("quiz-question").textContent = t(q.text);

    // Options
    var box = byId("options");
    box.innerHTML = "";
    q.options.forEach(function (opt, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(answers[current] === i));

      var check = document.createElement("span");
      check.className = "option__check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓"; // ✓

      var txt = document.createElement("span");
      txt.className = "option__text";
      txt.textContent = t(opt.text);

      btn.appendChild(check);
      btn.appendChild(txt);

      btn.addEventListener("click", function () {
        answers[current] = i;
        // update checked state without full re-render
        $all(".option", box).forEach(function (o, idx) {
          o.setAttribute("aria-checked", String(idx === i));
        });
        updateNavState();
      });

      box.appendChild(btn);
    });

    // Nav buttons
    byId("back-btn").hidden = (current === 0);

    var nextBtn = byId("next-btn");
    var isLast = (current === total - 1);
    nextBtn.textContent = isLast ? ui("see_result_button") : ui("next_button");

    updateNavState();
  }

  function updateNavState() {
    byId("next-btn").disabled = (answers[current] === null);
  }

  function goNext() {
    if (answers[current] === null) return; // require an answer
    if (current < QUESTIONS.length - 1) {
      current += 1;
      renderQuestion();
    } else {
      renderResult();
      showView("result");
    }
  }

  function goBack() {
    if (current > 0) {
      current -= 1;
      renderQuestion();
    }
  }

  /* ---------------------------------------------------------------
     6. Scoring  (MUST match the spec algorithm exactly)
        - tally weights per pole letter from chosen options
        - per axis in config order: higher pole wins, tie -> default
     --------------------------------------------------------------- */
  function computeCode() {
    var poleTotals = {};

    for (var i = 0; i < QUESTIONS.length; i++) {
      var sel = answers[i];
      if (sel === null) continue;
      var score = QUESTIONS[i].options[sel].score; // { <POLE>: weight }
      for (var pole in score) {
        if (Object.prototype.hasOwnProperty.call(score, pole)) {
          poleTotals[pole] = (poleTotals[pole] || 0) + score[pole];
        }
      }
    }

    var code = "";
    for (var a = 0; a < AXES.length; a++) {
      var axis = AXES[a];
      var poleA = axis.poles[0];
      var poleB = axis.poles[1];
      var va = poleTotals[poleA] || 0;
      var vb = poleTotals[poleB] || 0;
      var letter = (va > vb) ? poleA : (vb > va) ? poleB : axis.default;
      code += letter;
    }
    return code;
  }

  /* ---------------------------------------------------------------
     7. Result rendering
     --------------------------------------------------------------- */
  function renderResult() {
    var code = computeCode();
    var r = RESULTS[code];

    if (!r) {
      // Should never happen if data is valid; fail gracefully.
      showFatal();
      return;
    }

    byId("result-code").textContent = code;
    byId("result-name").textContent = t(r.name);
    byId("result-summary").textContent = t(r.summary);

    // Symptoms (bulleted)
    fillList(byId("result-symptoms"), r.symptoms);

    byId("result-strength").textContent = t(r.hidden_strength);
    byId("result-risk").textContent = t(r.main_risk);

    // Excuses (quoted)
    fillList(byId("result-excuses"), r.common_excuses);

    byId("result-workaround").textContent = t(r.workaround);

    // Compatibility
    var comp = r.compatibility || {};
    byId("result-pairs").textContent = compatLabel(comp.pairs_with);
    byId("result-clashes").textContent = compatLabel(comp.clashes_with);
    byId("result-compat-note").textContent = t(comp.note);

    byId("result-examiner").textContent = t(r.examiner_comment);
  }

  /* Show "<NAME> (CODE)" for a compatibility code, falling back to the
     raw code if the result is missing. Name is language-aware. */
  function compatLabel(code) {
    if (!code) return "";
    var res = RESULTS[code];
    return res ? (t(res.name) + " (" + code + ")") : code;
  }

  function fillList(ul, arr) {
    ul.innerHTML = "";
    (arr || []).forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = t(item);
      ul.appendChild(li);
    });
  }

  /* ---------------------------------------------------------------
     8. Copy result -> clipboard (current language) + toast
     --------------------------------------------------------------- */
  function buildShareText() {
    var code = computeCode();
    var r = RESULTS[code];
    if (!r) return "";

    var lines = [];
    lines.push(ui("share_title"));
    lines.push("");
    lines.push(ui("label_code") + ": " + code);
    lines.push(t(r.name));
    lines.push(t(r.summary));
    lines.push("");

    lines.push(ui("label_symptoms"));
    (r.symptoms || []).forEach(function (s) { lines.push("- " + t(s)); });
    lines.push("");

    lines.push(ui("label_hidden_strength") + ": " + t(r.hidden_strength));
    lines.push(ui("label_main_risk") + ": " + t(r.main_risk));
    lines.push("");

    lines.push(ui("label_excuses"));
    (r.common_excuses || []).forEach(function (e) { lines.push("“" + t(e) + "”"); });
    lines.push("");

    lines.push(ui("label_workaround") + ": " + t(r.workaround));
    lines.push("");

    var comp = r.compatibility || {};
    lines.push(ui("label_compatibility"));
    lines.push("  " + ui("label_pairs_with") + ": " + compatLabel(comp.pairs_with));
    lines.push("  " + ui("label_clashes_with") + ": " + compatLabel(comp.clashes_with));
    if (t(comp.note)) lines.push("  " + t(comp.note));
    lines.push("");

    lines.push(ui("label_examiner") + ": " + t(r.examiner_comment));

    return lines.join("\n");
  }

  function copyResult() {
    var text = buildShareText();

    function done() { showToast(ui("copied_toast")); }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text); done();
      });
    } else {
      fallbackCopy(text); done();
    }
  }

  /* Legacy clipboard fallback via a hidden textarea + execCommand. */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = byId("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    // force reflow so the transition runs
    void el.offsetWidth;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
      setTimeout(function () { el.hidden = true; }, 250);
    }, 1600);
  }

  /* ---------------------------------------------------------------
     9. Restart
     --------------------------------------------------------------- */
  function restart() {
    current = 0;
    answers = new Array(QUESTIONS.length).fill(null);
    showView("intro");
  }

  /* ---------------------------------------------------------------
     10. Language change — re-render current view live
     --------------------------------------------------------------- */
  function setLang(next) {
    if (next !== "zh" && next !== "en") return;
    lang = next;
    saveLang(lang);
    applyStaticUI();

    // Re-render whichever dynamic view is visible
    if (!views.quiz.hidden) renderQuestion();
    if (!views.result.hidden) renderResult();
  }

  /* ---------------------------------------------------------------
     11. Wire up & init
     --------------------------------------------------------------- */
  function init() {
    // Language pills
    $all(".pill[data-lang]").forEach(function (p) {
      p.addEventListener("click", function () { setLang(p.getAttribute("data-lang")); });
    });

    byId("start-btn").addEventListener("click", function () {
      current = 0;
      renderQuestion();
      showView("quiz");
    });

    byId("next-btn").addEventListener("click", goNext);
    byId("back-btn").addEventListener("click", goBack);
    byId("copy-btn").addEventListener("click", copyResult);
    byId("restart-btn").addEventListener("click", restart);

    applyStaticUI();
    showView("intro");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
