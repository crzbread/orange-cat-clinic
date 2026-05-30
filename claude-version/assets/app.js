/* =================================================================
   Orange Cat Personality Clinic — app.js
   Vanilla JS. Reads window.CLINIC_DATA (produced by tools/build.js).
   No hardcoded human-facing zh/en copy lives here; every visible
   string comes from CLINIC_DATA in the current language.
   ================================================================= */
// ============================================================================
// 這個檔案在做什麼?
// 這是「橘貓性格診所(Claude 版)」的前端應用邏輯。
// 它不自己寫死任何畫面文字,而是讀取由 tools/build.js 產生、掛在
// window.CLINIC_DATA 上的資料(包含設定、UI 文案、題目、結果),
// 然後負責:切換畫面(介紹/測驗/結果/錯誤)、一題一題渲染問題、
// 依使用者作答計分算出一個「人格代碼」、顯示對應結果、
// 提供「複製結果」與「重新開始」,以及中英文即時切換。
//
// 整個檔案包在一個 IIFE(立即執行函式)裡,目的是把所有變數關在
// 自己的範圍內,不去污染全域(global)環境,避免跟其他程式衝突。
//
// 新手導讀(由上而下的大段落):
//   0. 防呆檢查資料有沒有載入  1. 狀態(state)  2. 工具小函式
//   3. 切換畫面  4. 綁定靜態 UI 文字  5. 渲染題目  6. 計分演算法
//   7. 渲染結果  8. 複製到剪貼簿  9. 重新開始  10. 語言切換  11. 初始化
// ============================================================================
(function () {
  "use strict";

  /* ---------------------------------------------------------------
     0. Defensive load check
     --------------------------------------------------------------- */
  // 先把資料抓出來。如果不是在瀏覽器(沒有 window)就給 null,避免報錯。
  var DATA = (typeof window !== "undefined") ? window.CLINIC_DATA : null;

  // 防呆:資料缺一塊(設定/UI/題目/結果)都算「沒辦法跑」,
  // 直接顯示錯誤畫面並 return,停止後面所有邏輯。
  if (!DATA || !DATA.config || !DATA.ui || !DATA.questions || !DATA.results) {
    showFatal();
    return;
  }

  // 把資料拆成幾個常用的捷徑變數,後面程式碼讀起來比較短、比較好懂。
  var CONFIG    = DATA.config;
  var UI        = DATA.ui;
  var QUESTIONS = DATA.questions;
  var RESULTS   = DATA.results;
  // AXES 是四個「人格軸線」,順序很重要(代碼就是照這順序一個字母一個字母拼出來)。
  var AXES      = CONFIG.axes; // ordered: engine, battery, navigation, containment

  /* ---------------------------------------------------------------
     1. State
     --------------------------------------------------------------- */
  // 這一段是整個 App 的「狀態」:會隨著使用者操作而改變的資料。
  var LANG_KEY = "clinic_lang"; // 存在瀏覽器 localStorage 的鍵名,用來記住語言
  var lang = readLang();           // 目前語言:"zh"(中文)或 "en"(英文)
  var current = 0;                 // 目前在第幾題(從 0 開始算)
  // answers:每一題使用者選了哪個選項。長度等於題數,一開始全部填 null(代表還沒答)。
  var answers = new Array(QUESTIONS.length).fill(null); // index of chosen option per question

  // 先把四個主要畫面的 DOM 元素抓好放著,之後切換畫面才不用每次重新找。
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
  // 以下三個是查 DOM 用的小幫手,把冗長的原生寫法包成短名字。
  // byId:用 id 找一個元素。
  function byId(id) { return document.getElementById(id); }
  // $:用 CSS 選擇器找「第一個」符合的元素(可指定在某個 root 底下找)。
  function $(sel, root) { return (root || document).querySelector(sel); }
  // $all:用 CSS 選擇器找「全部」符合的元素,並轉成真正的陣列(才能用 forEach 等)。
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  // t():資料裡很多文字長這樣 { zh: "中文", en: "English" }。
  // 這個函式會依照「目前語言」挑出對應字串。
  // 找不到對應語言就退而求其次用中文(zh);傳進來是純字串就原樣回傳;null 則回空字串。
  /* Pick the current-language string from a {zh,en} object. */
  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] != null ? obj[lang] : (obj.zh != null ? obj.zh : "");
  }

  // ui():傳一個 UI 文案的 key(例如 "next_button"),回傳目前語言的字串。
  // 等於先去 UI 字典查出 {zh,en},再交給 t() 挑語言。
  /* Resolve a UI key (returns {zh,en} object) -> current-language string. */
  function ui(key) { return t(UI[key]); }

  // readLang():開啟頁面時,從 localStorage 讀回上次記住的語言。
  // 用 try/catch 是因為某些情況(隱私模式等)讀 localStorage 會丟例外。
  // 只接受 "en" 或 "zh",其他一律預設中文。
  function readLang() {
    var saved;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) { saved = null; }
    return (saved === "en" || saved === "zh") ? saved : "zh";
  }
  // saveLang():把目前語言寫回 localStorage,下次開頁面才記得。寫失敗就略過。
  function saveLang(v) {
    try { localStorage.setItem(LANG_KEY, v); } catch (e) { /* ignore */ }
  }

  // showFatal():出大事(資料載不到)時的「保命」畫面。
  // 會把其他正常畫面全部藏起來,只露出錯誤畫面,並寫上提示請工程師先跑 build。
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
  // showView():一次只顯示一個畫面。
  // 做法:把名字「不等於」目標的畫面都設成 hidden,只有目標那個顯示出來。
  // 最後捲回頁面最上方,讓使用者每次切換都從頂端開始看。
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
  // applyStaticUI():把畫面上「固定文字」依目前語言全部填好。
  // 凡是 HTML 標了 data-ui="某個key" 的元素,就把對應文案塞進去。
  // 切換語言時會再呼叫一次,所有外框文字才會跟著變。
  function applyStaticUI() {
    // 設定整份文件的語言屬性,方便無障礙(螢幕報讀軟體)判讀。
    // document language attribute for a11y
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "zh-Hant");

    // 找出所有 data-ui 元素,用它的 key 查文案後填入文字。
    $all("[data-ui]").forEach(function (el) {
      el.textContent = ui(el.getAttribute("data-ui"));
    });

    // 語言切換鈕(pill):把目前語言那顆的 aria-pressed 設成 true,其餘 false。
    // 這同時影響無障礙狀態與按下去的樣式。
    // Language pill pressed-state
    $all(".pill[data-lang]").forEach(function (p) {
      p.setAttribute("aria-pressed", String(p.getAttribute("data-lang") === lang));
    });
  }

  /* ---------------------------------------------------------------
     5. Quiz rendering
     --------------------------------------------------------------- */
  // renderQuestion():把「目前這一題」整個畫到測驗畫面上。
  // 包含:進度文字、進度條、題目文字、選項按鈕、上一題/下一題按鈕。
  // 每次換題或換語言都會重跑這個函式。
  function renderQuestion() {
    var total = QUESTIONS.length; // 總題數
    var q = QUESTIONS[current];   // 目前這一題的資料

    // 進度文字:文案裡有 {n} 與 {total} 兩個佔位符,把它換成實際數字。
    // 注意 current 從 0 算,所以顯示時要 +1 才是「第幾題」。
    // Progress text: replace {n} and {total}
    var progress = ui("question_progress")
      .replace("{n}", String(current + 1))
      .replace("{total}", String(total));
    byId("progress-text").textContent = progress;

    // 進度條:算出目前完成百分比,設定填滿寬度,並更新無障礙的 aria-valuenow。
    // Progress bar
    var pct = Math.round(((current + 1) / total) * 100);
    var fill = byId("progress-fill");
    fill.style.width = pct + "%";
    var bar = $(".progressbar");
    if (bar) bar.setAttribute("aria-valuenow", String(pct));

    // 題目文字:依目前語言填入。
    // Question text
    byId("quiz-question").textContent = t(q.text);

    // 選項:先清空容器,再為每個選項動態建立一顆按鈕。
    // 用 role="radio" + aria-checked 讓它在無障礙上像「單選題」。
    // Options
    var box = byId("options");
    box.innerHTML = ""; // 清掉上一題殘留的選項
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

      // 點某個選項時:記下這一題選了第 i 個,
      // 並更新所有選項的勾選狀態(只有被點的那顆是 true),不必整題重畫。
      // 最後更新「下一題」按鈕能不能按。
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

    // 導覽按鈕:第一題時藏起「上一題」;
    // 若是最後一題,「下一題」改字成「看結果」。
    // Nav buttons
    byId("back-btn").hidden = (current === 0);

    var nextBtn = byId("next-btn");
    var isLast = (current === total - 1);
    nextBtn.textContent = isLast ? ui("see_result_button") : ui("next_button");

    updateNavState();
  }

  // updateNavState():這一題還沒選答案時,把「下一題」鈕變成不可按(disabled)。
  function updateNavState() {
    byId("next-btn").disabled = (answers[current] === null);
  }

  // goNext():按「下一題/看結果」時的動作。
  // 還沒答就什麼都不做;不是最後一題就前進一題重畫;
  // 是最後一題就算結果、切到結果畫面。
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

  // goBack():按「上一題」時退一題重畫(已經在第一題就不動)。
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
  // computeCode():核心計分。把使用者的作答換算成一個「人格代碼」字串。
  // 概念:每個選項會給某些「極性字母(pole)」加分(權重);
  // 全部加總後,每條軸線比較它兩端哪一端分數高,贏的那端的字母就入選,
  // 平手則用該軸線預設字母。四條軸線依序拼起來就是最終代碼(例如四個字母)。
  // 註:這個演算法必須跟規格完全一致,不能隨意改。
  function computeCode() {
    // poleTotals:用來累計每個極性字母拿到多少分,例如 { E: 3, B: 1, ... }。
    var poleTotals = {};

    // 第一步:把每一題已選選項的 score 全部加進 poleTotals。
    for (var i = 0; i < QUESTIONS.length; i++) {
      var sel = answers[i];
      if (sel === null) continue; // 沒答的題目跳過
      var score = QUESTIONS[i].options[sel].score; // { <POLE>: weight }
      // 把這個選項帶來的每個極性分數,累加到總表上。
      for (var pole in score) {
        if (Object.prototype.hasOwnProperty.call(score, pole)) {
          poleTotals[pole] = (poleTotals[pole] || 0) + score[pole];
        }
      }
    }

    // 第二步:依軸線順序逐條決勝負,把贏家字母接到代碼字串後面。
    var code = "";
    for (var a = 0; a < AXES.length; a++) {
      var axis = AXES[a];
      var poleA = axis.poles[0]; // 這條軸線的一端字母
      var poleB = axis.poles[1]; // 另一端字母
      var va = poleTotals[poleA] || 0; // 這端的總分(沒拿過分就當 0)
      var vb = poleTotals[poleB] || 0; // 另一端的總分
      // 高分那端勝出;若平手則用該軸線的預設字母(axis.default)。
      var letter = (va > vb) ? poleA : (vb > va) ? poleB : axis.default;
      code += letter;
    }
    return code; // 例如 "EBNC" 之類的四字母代碼
  }

  /* ---------------------------------------------------------------
     7. Result rendering
     --------------------------------------------------------------- */
  // renderResult():把計分得到的代碼,對應到結果資料,並填滿結果畫面各欄位。
  // 包含:代碼、名稱、摘要、症狀清單、隱藏優點、主要風險、常見藉口、
  // 解法、相容/相剋對象與說明、考官評語。
  function renderResult() {
    var code = computeCode();     // 算出代碼
    var r = RESULTS[code];        // 用代碼查出對應的結果資料

    // 理論上資料正確就一定查得到;查不到代表資料有問題,退回錯誤畫面保命。
    if (!r) {
      // Should never happen if data is valid; fail gracefully.
      showFatal();
      return;
    }

    byId("result-code").textContent = code;
    byId("result-name").textContent = t(r.name);
    byId("result-summary").textContent = t(r.summary);

    // 症狀:是一個陣列,用 fillList 一條一條畫成項目清單(<li>)。
    // Symptoms (bulleted)
    fillList(byId("result-symptoms"), r.symptoms);

    byId("result-strength").textContent = t(r.hidden_strength);
    byId("result-risk").textContent = t(r.main_risk);

    // 常見藉口:同樣是陣列,畫成清單。
    // Excuses (quoted)
    fillList(byId("result-excuses"), r.common_excuses);

    byId("result-workaround").textContent = t(r.workaround);

    // 相容性:可能沒有這個欄位,所以用 || {} 給個空物件避免後面取值報錯。
    // Compatibility
    var comp = r.compatibility || {};
    byId("result-pairs").textContent = compatLabel(comp.pairs_with);
    byId("result-clashes").textContent = compatLabel(comp.clashes_with);
    byId("result-compat-note").textContent = t(comp.note);

    byId("result-examiner").textContent = t(r.examiner_comment);
  }

  /* Show "<NAME> (CODE)" for a compatibility code, falling back to the
     raw code if the result is missing. Name is language-aware. */
  // compatLabel():把一個相容/相剋的代碼,變成「名稱 (代碼)」這種好讀的字串。
  // 名稱會跟著語言走;若查不到對應結果,就退回只顯示原始代碼。
  function compatLabel(code) {
    if (!code) return "";
    var res = RESULTS[code];
    return res ? (t(res.name) + " (" + code + ")") : code;
  }

  // fillList():通用小工具。先清空 <ul>,再把陣列每個元素變成一個 <li> 塞進去。
  // arr 可能是 undefined,所以用 || [] 保底成空陣列。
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
  // buildShareText():把結果整理成一段純文字,方便使用者複製分享。
  // 用一個 lines 陣列一行一行 push,最後用換行字元接起來。
  // 所有標籤(label_xxx)與文案都依目前語言取,中英文分享內容才會一致。
  function buildShareText() {
    var code = computeCode();
    var r = RESULTS[code];
    if (!r) return ""; // 沒有結果就回空字串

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

  // copyResult():按「複製結果」時執行。先組好分享文字,再嘗試寫入剪貼簿。
  // 優先用新版 navigator.clipboard API;若不支援或失敗,改用舊版備援方案。
  // 不論成功與否,最後都跳出一個小提示(toast)告訴使用者已複製。
  function copyResult() {
    var text = buildShareText();

    function done() { showToast(ui("copied_toast")); }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        fallbackCopy(text); done(); // 新 API 失敗時走備援
      });
    } else {
      fallbackCopy(text); done(); // 瀏覽器太舊沒有新 API,直接走備援
    }
  }

  // fallbackCopy():舊版瀏覽器的複製備援做法。
  // 偷偷建立一個看不見的 textarea,把文字放進去、全選,再用 execCommand("copy"),
  // 複製完馬上把它從畫面移除。位置移到畫面外、透明,使用者完全看不到。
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

  // showToast():在畫面上跳出一個短暫的小提示(吐司),例如「已複製」。
  // toastTimer 記住計時器,連點時可先清掉舊的,避免提示亂閃。
  var toastTimer = null;
  function showToast(msg) {
    var el = byId("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    // 強制瀏覽器重新計算版面(讀 offsetWidth),CSS 漸入動畫才會正常觸發。
    // force reflow so the transition runs
    void el.offsetWidth;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    // 1.6 秒後淡出,再等 0.25 秒動畫跑完才真正隱藏。
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
      setTimeout(function () { el.hidden = true; }, 250);
    }, 1600);
  }

  /* ---------------------------------------------------------------
     9. Restart
     --------------------------------------------------------------- */
  // restart():重新開始。把題目歸零、答案全部清空,回到介紹畫面。
  function restart() {
    current = 0;
    answers = new Array(QUESTIONS.length).fill(null);
    showView("intro");
  }

  /* ---------------------------------------------------------------
     10. Language change — re-render current view live
     --------------------------------------------------------------- */
  // setLang():切換語言。更新狀態、記住選擇、重刷固定文字,
  // 並且只重畫「目前正顯示」的動態畫面(測驗或結果),讓畫面即時跟著變語言。
  function setLang(next) {
    if (next !== "zh" && next !== "en") return; // 只接受這兩種語言
    lang = next;
    saveLang(lang);
    applyStaticUI();

    // 哪個動態畫面開著就重畫哪個(其餘等切到時自然會用新語言畫)。
    // Re-render whichever dynamic view is visible
    if (!views.quiz.hidden) renderQuestion();
    if (!views.result.hidden) renderResult();
  }

  /* ---------------------------------------------------------------
     11. Wire up & init
     --------------------------------------------------------------- */
  // init():程式進入點。負責把所有按鈕事件接好,並顯示第一個畫面。
  function init() {
    // 語言切換鈕:點了就呼叫 setLang 切到對應語言。
    // Language pills
    $all(".pill[data-lang]").forEach(function (p) {
      p.addEventListener("click", function () { setLang(p.getAttribute("data-lang")); });
    });

    // 「開始」鈕:從第一題開始,畫出題目並切到測驗畫面。
    byId("start-btn").addEventListener("click", function () {
      current = 0;
      renderQuestion();
      showView("quiz");
    });

    // 其餘按鈕:下一題、上一題、複製結果、重新開始,各自接到對應函式。
    byId("next-btn").addEventListener("click", goNext);
    byId("back-btn").addEventListener("click", goBack);
    byId("copy-btn").addEventListener("click", copyResult);
    byId("restart-btn").addEventListener("click", restart);

    // 一開始先把固定文字填好,並顯示介紹畫面。
    applyStaticUI();
    showView("intro");
  }

  // 啟動時機:如果 HTML 還在載入,就等 DOM 準備好(DOMContentLoaded)再 init;
  // 若這支程式較晚才執行、DOM 早就好了,就直接 init。
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
