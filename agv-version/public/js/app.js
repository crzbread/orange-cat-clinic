/* -------------------------------------------------------------
 * ORANGE CAT PERSONALITY CLINIC: SINGLE-PAGE APPLICATION STATE
 * MANAGER & BINARY SCORING SYSTEM
 * ------------------------------------------------------------- */

/*
 * 【這個檔案在做什麼】
 * 這是「橘貓人格診斷所」這個小測驗網頁的主程式 (AGV 版)。
 * 它是一個 SPA(單頁應用):整個網站只有一個 HTML 頁面,
 * 我們用 JavaScript 切換不同的「畫面 (screen)」,而不是真的換頁。
 *
 * 主要負責四件事:
 *   1. 狀態機:用一個 state 物件記住「現在在哪個畫面、答到第幾題、選了什麼」。
 *   2. 畫面切換:landing(首頁) -> quiz(答題) -> loading(計算中) -> result(結果)。
 *   3. 語言切換:支援繁體中文 (zh) 與英文 (en),按按鈕可以即時切換。
 *   4. 計分邏輯:把每題答案的分數加總,用「二元比較」算出一個四碼代碼,
 *      再去資料裡找對應的結果卡片顯示出來。
 *
 * 重要前提:題目、結果、UI 文字等資料都放在另一支 data.js,
 * 透過全域變數 CLINIC_DATA 取用。本檔只負責流程與顯示。
 */

// SPA Global State
// state:整個 App 的「記憶體」。所有畫面共用這一份資料,改它就等於改狀態。
const state = {
    currentScreen: 'landing', // 'landing', 'quiz', 'loading', 'result'
    currentQuestionIndex: 0,
    answers: [], // Stores selected option IDs: ['a', 'b', 'c', ...]
    currentLang: 'zh', // 'zh' (Traditional Chinese) or 'en' (English)
    matchedResult: null // Stores the final matched result object
};

// Localized UI strings for elements not fully managed by data.js
// LOCAL_UI:少數沒有放進 data.js 的介面文字,直接寫死在這裡。
// 每個 key 底下都有 zh / en 兩種語言,顯示時依目前語言挑一個。
const LOCAL_UI = {
    welcome: {
        zh: "「愚蠢的人類，別指望我會像那些諮商師一樣摸摸你的頭。我這裡只有赤裸裸的故障剖析。如果你有勇氣面對自己爛透的性格，就點按鈕進來。」",
        en: "“Foolish human, do not expect me to pat your head like those therapists. I only offer raw analysis of your failures here. If you have the courage to face your trashy personality, click the button and enter.”"
    }
};

// Funny loading/calculating steps
// LOADING_STEPS:「計算中」畫面會輪播的搞笑文案。
// 每種語言是一個陣列,程式會每隔一段時間換下一句來製造氣氛。
const LOADING_STEPS = {
    zh: [
        "院長正在分析你的駝背弧度...",
        "評估你的外送點單頻率...",
        "測量你的拖延症晚期指數...",
        "計算你腦袋裡的水分比例...",
        "分析你對貓咪零食的奉獻潛力..."
    ],
    en: [
        "Sniffing your spine angle...",
        "Analyzing your food delivery frequency...",
        "Measuring your stage-four procrastination index...",
        "Calculating the water percentage in your brain...",
        "Assessing your potential for buying cat treats..."
    ]
};

/**
 * Returns localized string from CLINIC_DATA.ui with robust fallback
 * Support both:
 * 1. CLINIC_DATA.ui[key_name][lang] (standard structure matching validation)
 * 2. CLINIC_DATA.ui[lang][key_name] (alternative top-level structure)
 */
// getUIString:依「目前語言」從 CLINIC_DATA.ui 裡撈出一段介面文字。
// 為什麼要這麼囉嗦?因為資料可能用兩種不同的巢狀結構,這裡兩種都支援,
// 而且資料還沒載入或找不到時,會回傳空字串而不是直接壞掉(防呆)。
function getUIString(key) {
    // 防呆:資料檔還沒載入時不要硬取,先警告並回空字串。
    if (typeof CLINIC_DATA === 'undefined' || !CLINIC_DATA.ui) {
        console.warn('CLINIC_DATA is not loaded or missing UI dictionary.');
        return '';
    }
    
    const ui = CLINIC_DATA.ui;
    
    // Format 1: ui[key_name][lang]
    // 結構一:先用 key 找到一個物件,再用語言取值,例如 ui.title.zh
    if (ui[key] && typeof ui[key] === 'object') {
        return ui[key][state.currentLang] || '';
    }
    
    // Format 2: ui[lang][key_name]
    // 結構二:先用語言找到一個物件,再用 key 取值,例如 ui.zh.title
    if (ui[state.currentLang] && ui[state.currentLang][key]) {
        return ui[state.currentLang][key];
    }
    
    return '';
}

/**
 * Initialize SPA and set default translations
 */
// 程式進入點:等整個 HTML 載入完成 (DOMContentLoaded) 後才開始跑,
// 確保要操作的元素都已經存在,不會抓到 null。
document.addEventListener('DOMContentLoaded', () => {
    // Detect user language preference or default to Traditional Chinese
    // 偵測使用者瀏覽器語言:開頭是 en 就用英文,其餘一律預設繁體中文。
    const userLang = navigator.language || navigator.userLanguage;
    if (userLang.startsWith('en')) {
        state.currentLang = 'en';
    } else {
        state.currentLang = 'zh';
    }
    
    // Ensure active language button has class on load
    // 一開始就把語言切換鈕的「目前選中」樣式設定好。
    updateLanguageToggleButtons();
    
    // Render initial landing screen
    // 顯示第一個畫面:首頁。
    showScreen('landing');
});

/**
 * Toggles the language and re-renders the current screen in-place
 */
// changeLanguage:切換語言並就地重畫目前畫面。語言鈕的 onclick 會呼叫它。
function changeLanguage(lang) {
    // 如果點到的就是目前語言,什麼都不用做,直接結束。
    if (state.currentLang === lang) return;
    state.currentLang = lang;
    
    updateLanguageToggleButtons();
    updateLocalizedUI();
    
    // Re-render the active screen content if needed
    // 只有「題目」和「結果」畫面的內容跟語言有關,所以這兩種才需要重畫。
    if (state.currentScreen === 'quiz') {
        renderQuestion();
    } else if (state.currentScreen === 'result') {
        renderResult();
    }
}

/**
 * Update UI state of Language Selector Buttons
 */
// updateLanguageToggleButtons:更新中/英兩顆語言鈕的外觀與無障礙狀態。
// 目前語言那顆加上 active 樣式並設 aria-checked=true,另一顆則相反。
function updateLanguageToggleButtons() {
    const zhBtn = document.getElementById('lang-toggle-zh');
    const enBtn = document.getElementById('lang-toggle-en');
    
    if (state.currentLang === 'zh') {
        zhBtn.classList.add('active');
        zhBtn.setAttribute('aria-checked', 'true');
        enBtn.classList.remove('active');
        enBtn.setAttribute('aria-checked', 'false');
    } else {
        enBtn.classList.add('active');
        enBtn.setAttribute('aria-checked', 'true');
        zhBtn.classList.remove('active');
        zhBtn.setAttribute('aria-checked', 'false');
    }
}

/**
 * Switch active viewport section in SPA style
 */
// showScreen:SPA 的核心——同時間只顯示一個畫面,其餘藏起來。
// 傳入要顯示的畫面 id(landing / quiz / loading / result)。
function showScreen(screenId) {
    state.currentScreen = screenId;
    
    // 逐一檢查每個畫面:是要顯示的那個就 show 出來,其它的就藏起來。
    const screens = ['landing', 'quiz', 'loading', 'result'];
    screens.forEach(s => {
        const el = document.getElementById(`${s}-screen`);
        if (s === screenId) {
            el.style.display = 'block';
            // 讀取 offsetHeight 是一個小技巧:強制瀏覽器立刻重排版,
            // 這樣等一下加上 active 的淡入/滑入動畫才會正確觸發。
            el.offsetHeight; // Force reflow to ensure slide/fade transitions trigger cleanly
            el.classList.add('active');
        } else {
            el.classList.remove('active');
            el.style.display = 'none';
        }
    });
    
    updateLocalizedUI();
}

/**
 * Replace text contents dynamically using translation keys
 */
// updateLocalizedUI:依目前語言把畫面上的文字塞進對應的元素。
// 為了效率,只更新「目前所在畫面」需要的那些文字。
function updateLocalizedUI() {
    // Header
    document.getElementById('nav-clinic-name').textContent = state.currentLang === 'zh' ? '橘貓診斷所' : 'Orange Cat Clinic';
    
    // Landing
    if (state.currentScreen === 'landing') {
        document.getElementById('landing-title').textContent = getUIString('title');
        document.getElementById('landing-subtitle').textContent = getUIString('subtitle');
        document.getElementById('diagnostician-title').textContent = getUIString('diagnostician_title');
        document.getElementById('diagnostician-welcome').textContent = LOCAL_UI.welcome[state.currentLang];
        document.getElementById('start-btn-text').textContent = getUIString('start_btn');
    }
    
    // Loading
    if (state.currentScreen === 'loading') {
        document.getElementById('loading-heading').textContent = getUIString('calculating');
    }
    
    // Result
    if (state.currentScreen === 'result') {
        document.getElementById('symptoms-label').textContent = getUIString('symptoms_label');
        document.getElementById('excuses-label').textContent = getUIString('excuses_label');
        document.getElementById('workaround-label').textContent = getUIString('workaround_label');
        document.getElementById('cat-remark-label').textContent = getUIString('cat_remark_label');
        document.getElementById('strength-label').textContent = getUIString('strength_label');
        document.getElementById('risk-label').textContent = getUIString('risk_label');
        document.getElementById('compatibility-label').textContent = getUIString('compatibility_label');
        document.getElementById('copy-btn-text').textContent = getUIString('copy_btn');
        document.getElementById('restart-btn-text').textContent = getUIString('restart_btn');
    }
}

/**
 * Quiz flow: transition to first question
 */
// startQuiz:首頁「開始」鈕呼叫。把狀態重置成從頭,切到答題畫面並畫第一題。
function startQuiz() {
    state.currentQuestionIndex = 0;
    state.answers = [];
    state.matchedResult = null;
    showScreen('quiz');
    renderQuestion();
}

/**
 * Render standard question details
 */
// renderQuestion:把「目前這一題」畫到答題畫面上。
// 包含進度條、題目文字,以及動態產生 4 張選項卡片。
function renderQuestion() {
    // 防呆:題庫資料還沒載入就不要繼續,免得後面抓不到東西出錯。
    if (typeof CLINIC_DATA === 'undefined' || !CLINIC_DATA.questions) {
        console.error('Questions data is unavailable.');
        return;
    }
    
    const qList = CLINIC_DATA.questions;
    const qIndex = state.currentQuestionIndex;
    
    // 再防呆一次:題目索引超出範圍就停手,避免抓到不存在的題目。
    if (qIndex < 0 || qIndex >= qList.length) {
        console.error('Invalid question index:', qIndex);
        return;
    }
    
    const q = qList[qIndex];
    const lang = state.currentLang;
    
    // Progress bar calculations
    // 進度文字:拿到像「進度:{current}/{total}」的樣板,
    // 再把 {current} 換成目前第幾題、{total} 換成總題數。
    const progressPattern = getUIString('question_progress') || "Progress: {current}/{total}";
    const progressText = progressPattern
        .replace('{current}', qIndex + 1)
        .replace('{total}', qList.length);
    document.getElementById('quiz-progress-text').textContent = progressText;
    
    // 算出進度條要填滿的百分比,並設成填色區塊的寬度。
    const fillPercent = ((qIndex + 1) / qList.length) * 100;
    document.getElementById('quiz-progress-bar-fill').style.width = `${fillPercent}%`;
    
    // Render question header
    document.getElementById('quiz-question').textContent = q.text[lang];
    
    // Render 4 answer cards
    // 先把選項容器清空(innerHTML = ''),再重新長出這一題的所有選項卡片。
    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    
    // 對每個選項做一張卡片:65 是字母 A 的編碼,所以 65+idx 就是 A/B/C/D。
    q.options.forEach((opt, idx) => {
        const optionLetter = String.fromCharCode(65 + idx); // A, B, C, D
        
        const optionBtn = document.createElement('button');
        optionBtn.id = `option-${opt.id}`;
        optionBtn.className = 'option-card';
        // 點下這張卡片時,把這個選項的 id 交給 selectOption 處理。
        optionBtn.onclick = () => selectOption(opt.id);
        
        const letterSpan = document.createElement('span');
        letterSpan.className = 'option-letter';
        letterSpan.textContent = optionLetter;
        
        const contentSpan = document.createElement('span');
        contentSpan.className = 'option-content';
        contentSpan.textContent = opt.text[lang];
        
        optionBtn.appendChild(letterSpan);
        optionBtn.appendChild(contentSpan);
        optionsContainer.appendChild(optionBtn);
    });
}

/**
 * Action handler for choosing an answer
 */
// selectOption:使用者點了某個選項時呼叫。記下答案,然後決定下一步。
function selectOption(optId) {
    // 把這一題的答案存進 answers 陣列(用題目索引當位置)。
    state.answers[state.currentQuestionIndex] = optId;
    
    const qList = CLINIC_DATA.questions;
    // 還沒到最後一題:索引加一,畫下一題;否則進入計算流程。
    if (state.currentQuestionIndex < qList.length - 1) {
        state.currentQuestionIndex++;
        renderQuestion();
    } else {
        // Run calculated diagnostics
        runLoadingTransition();
    }
}

/**
 * Start calculating screen with 2 seconds dramatic transition
 */
// runLoadingTransition:答完最後一題後,先演一段約 2 秒的「計算中」動畫,
// 期間輪播搞笑文案,時間到才真正去計分並切到結果畫面。
function runLoadingTransition() {
    showScreen('loading');
    
    const steps = LOADING_STEPS[state.currentLang];
    const stepEl = document.getElementById('loading-text');
    let stepCount = 0;
    
    // Immediately set step 1
    stepEl.textContent = steps[0];
    stepEl.style.opacity = '1';
    
    // Update loading dialog steps every 500ms
    const intervalId = setInterval(() => {
        stepCount++;
        if (stepCount < steps.length) {
            // Smooth text swap opacity flickers
            stepEl.style.opacity = '0.3';
            setTimeout(() => {
                stepEl.textContent = steps[stepCount];
                stepEl.style.opacity = '1';
            }, 80);
        }
    }, 500);
    
    // Exactly 2000ms later, clear cycle and display results
    setTimeout(() => {
        clearInterval(intervalId);
        calculateScoresAndMatch();
    }, 2000);
}

/**
 * Score computation for personality axes
 */
// calculateScoresAndMatch:本檔的計分大腦。
// 流程:把所有答案的分數加總到 8 個維度 -> 兩兩 PK 出四碼代碼 ->
// 用代碼去結果資料裡找對應的人格卡片 -> 切到結果畫面。
// 八個維度其實是四組對立面:H/L、P/A、S/D、E/I,每組只會勝出一個字母。
function calculateScoresAndMatch() {
    // totals:八個維度的累計分數,全部從 0 開始。
    const totals = { H: 0, L: 0, P: 0, A: 0, S: 0, D: 0, E: 0, I: 0 };
    
    // Gather and sum score sets
    // 走過每一題的答案,找到對應選項,把該選項的各維度分數加進 totals。
    state.answers.forEach((optId, qIdx) => {
        const question = CLINIC_DATA.questions[qIdx];
        // 用選項 id 在這一題的選項清單裡找到被選中的那個選項。
        const option = question.options.find(o => o.id === optId);
        if (option && option.scores) {
            // 把這個選項帶來的每個維度分數加上去。
            for (const [dim, weight] of Object.entries(option.scores)) {
                // 只加我們認得的維度,避免資料有怪鍵時亂加。
                if (totals.hasOwnProperty(dim)) {
                    totals[dim] += weight;
                }
            }
        }
    });
    
    // Binary comparison axes
    // 二元比較:每組對立維度比大小,分數高(或相等時取前者)的字母勝出,
    // 四組各取一字母,串起來就是像 "HPSE" 這樣的四碼人格代碼。
    const code = 
        (totals.H >= totals.L ? 'H' : 'L') +
        (totals.P >= totals.A ? 'P' : 'A') +
        (totals.S >= totals.D ? 'S' : 'D') +
        (totals.E >= totals.I ? 'E' : 'I');
        
    console.log(`Scores calculated: H:${totals.H} L:${totals.L} P:${totals.P} A:${totals.A} S:${totals.S} D:${totals.D} E:${totals.E} I:${totals.I}`);
    console.log(`Combined Code: ${code}`);
    
    // Match final card definition from results scope
    // 用算出來的代碼,在結果清單裡找到 code 相同的那張人格卡片。
    const match = CLINIC_DATA.results.find(res => res.code === code);
    if (match) {
        state.matchedResult = match;
    } else {
        // Graceful safety fallback
        // 萬一資料缺漏、找不到對應卡片,就退而用第一筆當保底,避免畫面空白。
        console.warn(`No result matched for code: "${code}". Defaulting to first result.`);
        state.matchedResult = CLINIC_DATA.results[0];
    }
    
    // Switch to results view
    showScreen('result');
    renderResult();
}

/**
 * Populates result fields with bilingual support
 */
// renderResult:把配對到的人格卡片內容填進結果畫面的各個欄位。
// 所有文字都依目前語言 (res.xxx[lang]) 取值,所以切換語言時會重畫。
function renderResult() {
    const res = state.matchedResult;
    // 還沒算出結果就什麼都別做。
    if (!res) return;
    
    const lang = state.currentLang;
    
    // Top codes & title
    document.getElementById('result-code').textContent = res.code;
    document.getElementById('result-name').textContent = res.name[lang];
    document.getElementById('result-summary').textContent = res.summary[lang];
    
    // Primary symptoms array
    // 症狀是一個清單:先清空容器,再把每一條症狀做成一個 <li> 加進去。
    const symptomsContainer = document.getElementById('result-symptoms');
    symptomsContainer.innerHTML = '';
    
    const symptoms = res.symptoms[lang];
    // 保險起見,確認真的是陣列才跑迴圈。
    if (Array.isArray(symptoms)) {
        symptoms.forEach(symptom => {
            const li = document.createElement('li');
            li.textContent = symptom;
            symptomsContainer.appendChild(li);
        });
    }
    
    // Detailed metrics
    document.getElementById('result-excuses').textContent = `「${res.excuses[lang]}」`;
    document.getElementById('result-workaround').textContent = res.workaround[lang];
    document.getElementById('result-strength').textContent = res.hidden_strength[lang];
    document.getElementById('result-risk').textContent = res.main_risk[lang];
    document.getElementById('result-compatibility').textContent = res.compatibility[lang];
    document.getElementById('result-comment').textContent = `「${res.cat_comment[lang]}」`;
}

/**
 * Restart quiz: clears state and switches to landing
 */
// restartTest:結果畫面「重新測驗」鈕呼叫。把狀態清乾淨並回到首頁。
function restartTest() {
    state.currentQuestionIndex = 0;
    state.answers = [];
    state.matchedResult = null;
    showScreen('landing');
}

/**
 * Clipboard system copy formatted reports
 */
// copyResult:把診斷結果組成一段純文字報告,複製到剪貼簿方便分享。
// 會依語言組不同版本的文案,最後附上本頁網址(用 location 動態組出來)。
function copyResult() {
    const res = state.matchedResult;
    if (!res) return;
    
    const lang = state.currentLang;
    let report = "";
    
    if (lang === 'zh') {
        report = `🐱【橘貓人格診斷所：人生故障 16 型】診斷報告 🐱\n` +
                 `--------------------------------------------------\n` +
                 `診斷代碼：${res.code} - ${res.name.zh}\n` +
                 `臨床摘要：${res.summary.zh}\n\n` +
                 `⚠️ ${getUIString('symptoms_label')}：\n` +
                 (res.symptoms.zh.map(s => `- ${s}`).join('\n')) + `\n\n` +
                 `✨ ${getUIString('strength_label')}：\n${res.hidden_strength.zh}\n\n` +
                 `🔥 ${getUIString('risk_label')}：\n${res.main_risk.zh}\n\n` +
                 `💬 ${getUIString('excuses_label')}：\n「${res.excuses.zh}」\n\n` +
                 `🔧 ${getUIString('workaround_label')}：\n${res.workaround.zh}\n\n` +
                 `🤝 ${getUIString('compatibility_label')}：\n${res.compatibility.zh}\n\n` +
                 `🐾 ${getUIString('cat_remark_label')}：\n「${res.cat_comment.zh}」\n` +
                 `--------------------------------------------------\n` +
                 `👉 快來測量你的人格故障：${window.location.origin}${window.location.pathname}`;
    } else {
        report = `🐱【Orange Cat Personality Clinic: 16 Broken Types】🐱\n` +
                 `--------------------------------------------------\n` +
                 `Diagnostic Code: ${res.code} - ${res.name.en}\n` +
                 `Summary: ${res.summary.en}\n\n` +
                 `⚠️ ${getUIString('symptoms_label')}:\n` +
                 (res.symptoms.en.map(s => `- ${s}`).join('\n')) + `\n\n` +
                 `✨ ${getUIString('strength_label')}:\n${res.hidden_strength.en}\n\n` +
                 `🔥 ${getUIString('risk_label')}:\n${res.main_risk.en}\n\n` +
                 `💬 ${getUIString('excuses_label')}:\n"${res.excuses.en}"\n\n` +
                 `🔧 ${getUIString('workaround_label')}:\n${res.workaround.en}\n\n` +
                 `🤝 ${getUIString('compatibility_label')}:\n${res.compatibility.en}\n\n` +
                 `🐾 ${getUIString('cat_remark_label')}:\n"${res.cat_comment.en}"\n` +
                 `--------------------------------------------------\n` +
                 `👉 Diagnose your own personality failures: ${window.location.origin}${window.location.pathname}`;
    }
    
    // Copy process using navigator.clipboard
    // 首選用現代的 navigator.clipboard API 寫入剪貼簿,成功就跳提示。
    navigator.clipboard.writeText(report).then(() => {
        showToast(getUIString('copy_success') || "Copied to clipboard!");
    }).catch(err => {
        // 失敗時(例如非 https 或舊瀏覽器)改走下面的傳統備援做法。
        console.error('Navigator copy failed. Trying fallback.', err);
        
        // Fallback for non-secure contexts or legacy engines
        // 備援:偷偷放一個看不見的 textarea,選取內容後用舊的 execCommand 複製。
        const textArea = document.createElement("textarea");
        textArea.value = report;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        // 嘗試複製;連這招都失敗就提示使用者自己手動複製。
        try {
            document.execCommand('copy');
            showToast(getUIString('copy_success') || "Copied to clipboard!");
        } catch (e) {
            console.error('Fallback copy also failed.', e);
            showToast(lang === 'zh' ? '複製失敗，請手動複製診斷內容。' : 'Failed to copy, please copy manually.');
        }
        // 不管成功與否,都把這個暫時的 textarea 移除,保持畫面乾淨。
        document.body.removeChild(textArea);
    });
}

/**
 * Visual feedback for copy interactions
 */
// showToast:在畫面上顯示一則小提示(toast),例如「已複製」。
// 加上 active 類別讓它出現,3.2 秒後自動消失。
function showToast(msg) {
    const toast = document.getElementById('toast-notification');
    const toastMsg = document.getElementById('toast-message');
    
    toastMsg.textContent = msg;
    toast.classList.add('active');
    
    // 若前一個提示的計時器還在,先清掉,避免多次點擊時提前消失。
    if (window.toastTimeout) {
        clearTimeout(window.toastTimeout);
    }
    
    window.toastTimeout = setTimeout(() => {
        toast.classList.remove('active');
    }, 3200);
}
