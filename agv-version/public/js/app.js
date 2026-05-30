/* -------------------------------------------------------------
 * ORANGE CAT PERSONALITY CLINIC: SINGLE-PAGE APPLICATION STATE
 * MANAGER & BINARY SCORING SYSTEM
 * ------------------------------------------------------------- */

// SPA Global State
const state = {
    currentScreen: 'landing', // 'landing', 'quiz', 'loading', 'result'
    currentQuestionIndex: 0,
    answers: [], // Stores selected option IDs: ['a', 'b', 'c', ...]
    currentLang: 'zh', // 'zh' (Traditional Chinese) or 'en' (English)
    matchedResult: null // Stores the final matched result object
};

// Localized UI strings for elements not fully managed by data.js
const LOCAL_UI = {
    welcome: {
        zh: "「愚蠢的人類，別指望我會像那些諮商師一樣摸摸你的頭。我這裡只有赤裸裸的故障剖析。如果你有勇氣面對自己爛透的性格，就點按鈕進來。」",
        en: "“Foolish human, do not expect me to pat your head like those therapists. I only offer raw analysis of your failures here. If you have the courage to face your trashy personality, click the button and enter.”"
    }
};

// Funny loading/calculating steps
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
function getUIString(key) {
    if (typeof CLINIC_DATA === 'undefined' || !CLINIC_DATA.ui) {
        console.warn('CLINIC_DATA is not loaded or missing UI dictionary.');
        return '';
    }
    
    const ui = CLINIC_DATA.ui;
    
    // Format 1: ui[key_name][lang]
    if (ui[key] && typeof ui[key] === 'object') {
        return ui[key][state.currentLang] || '';
    }
    
    // Format 2: ui[lang][key_name]
    if (ui[state.currentLang] && ui[state.currentLang][key]) {
        return ui[state.currentLang][key];
    }
    
    return '';
}

/**
 * Initialize SPA and set default translations
 */
document.addEventListener('DOMContentLoaded', () => {
    // Detect user language preference or default to Traditional Chinese
    const userLang = navigator.language || navigator.userLanguage;
    if (userLang.startsWith('en')) {
        state.currentLang = 'en';
    } else {
        state.currentLang = 'zh';
    }
    
    // Ensure active language button has class on load
    updateLanguageToggleButtons();
    
    // Render initial landing screen
    showScreen('landing');
});

/**
 * Toggles the language and re-renders the current screen in-place
 */
function changeLanguage(lang) {
    if (state.currentLang === lang) return;
    state.currentLang = lang;
    
    updateLanguageToggleButtons();
    updateLocalizedUI();
    
    // Re-render the active screen content if needed
    if (state.currentScreen === 'quiz') {
        renderQuestion();
    } else if (state.currentScreen === 'result') {
        renderResult();
    }
}

/**
 * Update UI state of Language Selector Buttons
 */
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
function showScreen(screenId) {
    state.currentScreen = screenId;
    
    const screens = ['landing', 'quiz', 'loading', 'result'];
    screens.forEach(s => {
        const el = document.getElementById(`${s}-screen`);
        if (s === screenId) {
            el.style.display = 'block';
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
function renderQuestion() {
    if (typeof CLINIC_DATA === 'undefined' || !CLINIC_DATA.questions) {
        console.error('Questions data is unavailable.');
        return;
    }
    
    const qList = CLINIC_DATA.questions;
    const qIndex = state.currentQuestionIndex;
    
    if (qIndex < 0 || qIndex >= qList.length) {
        console.error('Invalid question index:', qIndex);
        return;
    }
    
    const q = qList[qIndex];
    const lang = state.currentLang;
    
    // Progress bar calculations
    const progressPattern = getUIString('question_progress') || "Progress: {current}/{total}";
    const progressText = progressPattern
        .replace('{current}', qIndex + 1)
        .replace('{total}', qList.length);
    document.getElementById('quiz-progress-text').textContent = progressText;
    
    const fillPercent = ((qIndex + 1) / qList.length) * 100;
    document.getElementById('quiz-progress-bar-fill').style.width = `${fillPercent}%`;
    
    // Render question header
    document.getElementById('quiz-question').textContent = q.text[lang];
    
    // Render 4 answer cards
    const optionsContainer = document.getElementById('quiz-options');
    optionsContainer.innerHTML = '';
    
    q.options.forEach((opt, idx) => {
        const optionLetter = String.fromCharCode(65 + idx); // A, B, C, D
        
        const optionBtn = document.createElement('button');
        optionBtn.id = `option-${opt.id}`;
        optionBtn.className = 'option-card';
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
function selectOption(optId) {
    state.answers[state.currentQuestionIndex] = optId;
    
    const qList = CLINIC_DATA.questions;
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
function calculateScoresAndMatch() {
    const totals = { H: 0, L: 0, P: 0, A: 0, S: 0, D: 0, E: 0, I: 0 };
    
    // Gather and sum score sets
    state.answers.forEach((optId, qIdx) => {
        const question = CLINIC_DATA.questions[qIdx];
        const option = question.options.find(o => o.id === optId);
        if (option && option.scores) {
            for (const [dim, weight] of Object.entries(option.scores)) {
                if (totals.hasOwnProperty(dim)) {
                    totals[dim] += weight;
                }
            }
        }
    });
    
    // Binary comparison axes
    const code = 
        (totals.H >= totals.L ? 'H' : 'L') +
        (totals.P >= totals.A ? 'P' : 'A') +
        (totals.S >= totals.D ? 'S' : 'D') +
        (totals.E >= totals.I ? 'E' : 'I');
        
    console.log(`Scores calculated: H:${totals.H} L:${totals.L} P:${totals.P} A:${totals.A} S:${totals.S} D:${totals.D} E:${totals.E} I:${totals.I}`);
    console.log(`Combined Code: ${code}`);
    
    // Match final card definition from results scope
    const match = CLINIC_DATA.results.find(res => res.code === code);
    if (match) {
        state.matchedResult = match;
    } else {
        // Graceful safety fallback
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
function renderResult() {
    const res = state.matchedResult;
    if (!res) return;
    
    const lang = state.currentLang;
    
    // Top codes & title
    document.getElementById('result-code').textContent = res.code;
    document.getElementById('result-name').textContent = res.name[lang];
    document.getElementById('result-summary').textContent = res.summary[lang];
    
    // Primary symptoms array
    const symptomsContainer = document.getElementById('result-symptoms');
    symptomsContainer.innerHTML = '';
    
    const symptoms = res.symptoms[lang];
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
function restartTest() {
    state.currentQuestionIndex = 0;
    state.answers = [];
    state.matchedResult = null;
    showScreen('landing');
}

/**
 * Clipboard system copy formatted reports
 */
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
    navigator.clipboard.writeText(report).then(() => {
        showToast(getUIString('copy_success') || "Copied to clipboard!");
    }).catch(err => {
        console.error('Navigator copy failed. Trying fallback.', err);
        
        // Fallback for non-secure contexts or legacy engines
        const textArea = document.createElement("textarea");
        textArea.value = report;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            showToast(getUIString('copy_success') || "Copied to clipboard!");
        } catch (e) {
            console.error('Fallback copy also failed.', e);
            showToast(lang === 'zh' ? '複製失敗，請手動複製診斷內容。' : 'Failed to copy, please copy manually.');
        }
        document.body.removeChild(textArea);
    });
}

/**
 * Visual feedback for copy interactions
 */
function showToast(msg) {
    const toast = document.getElementById('toast-notification');
    const toastMsg = document.getElementById('toast-message');
    
    toastMsg.textContent = msg;
    toast.classList.add('active');
    
    if (window.toastTimeout) {
        clearTimeout(window.toastTimeout);
    }
    
    window.toastTimeout = setTimeout(() => {
        toast.classList.remove('active');
    }, 3200);
}
