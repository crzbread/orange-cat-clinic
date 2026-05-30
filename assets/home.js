/* ===========================================================================
   橘貓人格診斷所 — 比較首頁的互動邏輯 (assets/home.js)
   ---------------------------------------------------------------------------
   這支檔案做三件事:
     1. 中英文切換(把畫面上有 data-i18n 的文字換成對應語言)
     2. 把使用者選的語言記在瀏覽器(localStorage),下次來自動沿用
     3. 點「看三個版本 ↓」時平滑捲動到卡片區

   設計原則:所有會出現的文字都集中放在下面的 I18N 字典,HTML 只放
   data-i18n="key" 當標記。要改文案、加語言,改這一份就好。
   =========================================================================== */
(function () {
  "use strict";

  /* ---------- 文案字典:每個 key 都有 zh / en 兩種寫法 ---------- */
  var I18N = {
    brand:        { zh: "橘貓人格診斷所", en: "Orange Cat Clinic" },

    hero_eyebrow: { zh: "三個 AI · 同一份測驗 · 三種風格", en: "Three AIs · One Quiz · Three Styles" },
    hero_title:   { zh: "橘貓人格診斷所", en: "Orange Cat Personality Clinic" },
    hero_subtitle:{ zh: "人生故障 16 型", en: "16 Ways Your Life Stalls" },
    hero_lead:    {
      zh: "同一份由「橘貓院長」主持的人格測驗,交給三個不同的 AI 各自打造。概念一樣,做法卻完全不同——點進去,看看哪一版最對你的味。",
      en: "The same quiz, hosted by the Orange Cat Examiner, built three different ways by three different AIs. Same idea, totally different execution — click in and see which one fits you."
    },
    hero_cta:     { zh: "看三個版本 ↓", en: "See the three versions ↓" },

    same_title:   { zh: "三個版本一樣的地方", en: "What all three share" },
    same_1:       { zh: "主題:由慵懶又毒舌的橘貓院長替你的「人生故障」看診", en: "Theme: a lazy, sharp-tongued orange cat examiner diagnoses your life's failure mode" },
    same_2:       { zh: "12 道題目,測出 16 種「故障人格」其中一型", en: "12 questions that sort you into 1 of 16 broken personality types" },
    same_3:       { zh: "中英雙語,結果可一鍵複製分享", en: "Bilingual (中/EN), with one-tap copy to share your result" },
    same_4:       { zh: "純前端靜態網站,資料都從 YAML 產生", en: "Pure front-end static site; all data is generated from YAML" },

    diff_title:   { zh: "三個 AI 不一樣的地方", en: "What each AI did differently" },
    diff_1:       { zh: "診斷軸與型號代碼:每個 AI 自己設計一套", en: "Diagnostic axes & type codes: each AI designed its own" },
    diff_2:       { zh: "題目與結果文案:各寫各的,語氣風格不同", en: "Questions & result copy: written separately, different voices" },
    diff_3:       { zh: "介面設計:深色玻璃感 / 極簡 / 臨床診療單", en: "Interface: dark glassmorphism / minimal / clinical intake sheet" },
    diff_4:       { zh: "程式架構:狀態機、ES module、IIFE 各有取捨", en: "Code architecture: state machine, ES modules, IIFE — different trade-offs" },

    versions_title:{ zh: "三個 AI 版本,點進去比一比", en: "Three AI builds — open and compare" },
    versions_hint:{ zh: "小撇步:在新分頁分別打開三個版本,並排比較最有感。", en: "Tip: open each in its own tab and compare them side by side." },

    agv_tag:      { zh: "版本一 · Antigravity", en: "Build 1 · Antigravity" },
    agv_title:    { zh: "深色玻璃擬態", en: "Dark Glassmorphism" },
    agv_desc:     { zh: "霓虹光暈、毛玻璃質感的單頁式體驗,搭配載入動畫與深色高級風。", en: "A single-page experience with neon glow and frosted glass, loading animations and a premium dark look." },

    codex_tag:    { zh: "版本二 · Codex", en: "Build 2 · Codex" },
    codex_title:  { zh: "極簡模組化", en: "Minimal & Modular" },
    codex_desc:   { zh: "乾淨留白、以 JavaScript 模組動態渲染,計分邏輯獨立、結構清楚。", en: "Clean whitespace, rendered dynamically with JavaScript modules; scoring logic is separated and the structure is clear." },

    orange_tag:   { zh: "版本三 · Orange Cat", en: "Build 3 · Orange Cat" },
    orange_title: { zh: "臨床診療單", en: "Clinical Intake Sheet" },
    orange_desc:  { zh: "仿照診所掛號單/診斷書的版面,附故障型號印章與手繪貓頭,無障礙做得最完整。", en: "Laid out like a clinic intake form, with a fault-code stamp and a hand-drawn cat head; the most complete accessibility." },

    enter:        { zh: "進入體驗 →", en: "Open it →" },
    new_tab:      { zh: " (另開新分頁)", en: " (opens in a new tab)" },
    lang_group:   { zh: "語言", en: "Language" },

    disclaimer:   { zh: "本測驗純屬娛樂,並非任何醫療、心理或專業診斷。如果覺得「被說中了」,那只是剛好而已。", en: "For entertainment only — not a medical, psychological, or professional diagnosis. If it feels like it's reading you, that's just a coincidence." },
    footer:       { zh: "橘貓人格診斷所 · 三個 AI 版本並排比較", en: "Orange Cat Personality Clinic · Three AI builds, side by side" }
  };

  var STORAGE_KEY = "occ_home_lang";   // 記住語言用的 localStorage 鍵名
  var lang = readInitialLang();        // 目前語言:"zh" 或 "en"

  /* ---------- 決定一開始要用哪個語言 ----------
     優先序:① 上次存的選擇 → ② 瀏覽器語言(中文系 → zh)→ ③ 預設 zh */
  function readInitialLang() {
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* 無痕模式可能會擋,忽略 */ }
    if (saved === "zh" || saved === "en") return saved;
    var nav = (navigator.language || "zh").toLowerCase();
    return nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  /* ---------- 套用語言:把畫面上所有 data-i18n 的文字換掉 ---------- */
  function applyLang() {
    // 1) 換每個有 data-i18n 標記的元素文字
    var nodes = document.querySelectorAll("[data-i18n]");
    nodes.forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var entry = I18N[key];
      if (entry && entry[lang]) el.textContent = entry[lang];
    });

    // 2) 更新 <html lang>,對 SEO 與無障礙(螢幕報讀)友善
    document.documentElement.lang = (lang === "zh") ? "zh-Hant" : "en";

    // 3) 更新語言按鈕的「選中」狀態(CSS class 給視覺、aria-pressed 給螢幕報讀)
    document.querySelectorAll(".lang__btn").forEach(function (btn) {
      var on = (btn.getAttribute("data-lang") === lang);
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", String(on));
    });

    // 4) 語言切換群組的無障礙標籤,也跟著語言走(原本在 HTML 裡寫死英文 Language)
    var group = document.querySelector(".lang");
    if (group && I18N.lang_group) group.setAttribute("aria-label", I18N.lang_group[lang]);
  }

  /* ---------- 切換語言並記住 ---------- */
  function setLang(next) {
    if (next !== "zh" && next !== "en") return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* 忽略 */ }
    applyLang();
  }

  /* ---------- 綁定事件 + 初始化 ---------- */
  function init() {
    // 語言按鈕
    document.querySelectorAll(".lang__btn").forEach(function (btn) {
      btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang")); });
    });

    // 「看三個版本 ↓」平滑捲動到卡片區(若使用者偏好減少動態,就直接跳)
    var cta = document.querySelector('a[href="#versions"]');
    var target = document.getElementById("versions");
    if (cta && target) {
      cta.addEventListener("click", function (e) {
        e.preventDefault();
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
    }

    applyLang();   // 一進頁面先套用一次語言
  }

  // 視 HTML 是否解析完成,決定現在執行還是等 DOMContentLoaded
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
