// ============================================================
// 這個檔案在做什麼?
// 這是 AGV 版的「YAML 結構驗證腳本」。
// 它會讀取 data/ 資料夾裡的三個 YAML 設定檔(題目、結果、介面文字),
// 然後逐項檢查格式是否正確(欄位有沒有缺、數量對不對、分數合不合法等)。
// 用途:在正式部署前先跑這支腳本,確保資料檔沒寫錯,避免上線後壞掉。
// 驗證通過會印綠色訊息並以代碼 0 結束;只要有一項錯誤就印紅色訊息並以代碼 1 結束。
// 通常會被 CI 或開發者手動用 `node scripts/validate.js` 執行。
// ============================================================

// 載入 Node.js 內建模組:fs 讀檔、path 處理路徑;js-yaml 用來把 YAML 文字轉成 JS 物件
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// 算出三個 YAML 檔案的絕對路徑。__dirname 是「本檔案所在資料夾」,
// '..' 往上一層回到 agv-version,再進到 data 資料夾。
const DATA_DIR = path.join(__dirname, '..', 'data');
const QUESTIONS_PATH = path.join(DATA_DIR, 'questions.yaml');
const RESULTS_PATH = path.join(DATA_DIR, 'results.yaml');
const UI_PATH = path.join(DATA_DIR, 'ui.yaml');

// 兩個小工具:把訊息印到終端機。
// \x1b[31m 是紅色、\x1b[32m 是綠色、\x1b[0m 把顏色重設回預設,
// 這樣錯誤訊息會是紅字、成功訊息會是綠字,讓人一眼看出結果。
function logError(msg) {
  console.error(`\x1b[31m[VALIDATION ERROR] ${msg}\x1b[0m`);
}

function logSuccess(msg) {
  console.log(`\x1b[32m[VALIDATION SUCCESS] ${msg}\x1b[0m`);
}

// 驗證 ui.yaml(介面文字檔):
// 確認每個介面要用到的文字(標題、按鈕、標籤等)都有,而且中英文都齊全。
// 為什麼:介面少了某個 key 或缺中/英翻譯,畫面就會顯示空白或出錯。
function validateUI(uiData) {
  // 先確定讀進來的是有效的物件,不是 null 或字串等其他型別
  if (!uiData || typeof uiData !== 'object') {
    throw new Error('UI data must be a valid YAML object.');
  }

  // 這支腳本同時支援兩種寫法:
  // 1. 語言優先(language-first):最外層先分 zh / en,底下再放各個 key
  // 2. key 優先(key-first):最外層先放各個 key,底下再分 zh / en
  // 只要最外層同時有 zh 和 en,就判定為「語言優先」結構。
  // Handle both key-first and language-first structures
  const hasLangFirst = uiData.zh && uiData.en;
  
  // 介面一定要有的文字 key 清單;少任何一個就算驗證失敗
  const requiredKeys = [
    'title', 'subtitle', 'start_btn', 'lang_zh', 'lang_en', 
    'question_progress', 'calculating', 'restart_btn', 'copy_btn', 
    'copy_success', 'diagnostician_title', 'cat_remark_label', 
    'strength_label', 'risk_label', 'excuses_label', 'workaround_label', 
    'compatibility_label', 'symptoms_label'
  ];
  
  // 逐一檢查上面每個必填 key;依結構不同走不同的檢查方式
  for (const key of requiredKeys) {
    if (hasLangFirst) {
      if (!uiData.zh[key]) {
        throw new Error(`ui.yaml is missing Traditional Chinese (zh) key: "${key}"`);
      }
      if (!uiData.en[key]) {
        throw new Error(`ui.yaml is missing English (en) key: "${key}"`);
      }
    } else {
      if (!uiData[key]) {
        throw new Error(`ui.yaml is missing key: "${key}"`);
      }
      if (!uiData[key].zh || !uiData[key].en) {
        throw new Error(`ui.yaml key "${key}" must contain both "zh" and "en" translations.`);
      }
    }
  }
  logSuccess('ui.yaml is valid.');
}

// 驗證 questions.yaml(題目檔):
// 確認剛好有 12 題,每題的 id、題目文字、四個選項、選項分數都正確。
// 為什麼:測驗流程固定 12 題、每題 4 選項,資料寫錯會讓測驗算分或顯示出問題。
function validateQuestions(qData) {
  // 同時支援兩種寫法:最外層直接是陣列,或包在 { questions: [...] } 裡面
  // Support both direct array and wrapped array
  const list = Array.isArray(qData) ? qData : qData.questions;
  
  // 拿到的東西必須是陣列,否則格式就是錯的
  if (!Array.isArray(list)) {
    throw new Error('questions.yaml must contain a top-level array or a "questions" key with an array.');
  }

  // 題數必須剛好 12 題,多一題或少一題都不行
  if (list.length !== 12) {
    throw new Error(`questions.yaml must contain exactly 12 questions. Found: ${list.length}`);
  }

  // 合法的「分數維度代碼」共 8 個(四組對立面向);選項的每個 key 必須是 a/b/c/d
  const validDimensions = ['H', 'L', 'P', 'A', 'S', 'D', 'E', 'I'];
  const optionKeys = ['a', 'b', 'c', 'd'];

  // 逐題檢查;idx 從 0 開始,qNum 是給人看的第幾題(從 1 開始)
  list.forEach((q, idx) => {
    const qNum = idx + 1;
    // 題目的 id 必須等於它在陣列中的位置(第 1 題 id 要是 1,依此類推)
    if (q.id !== qNum) {
      throw new Error(`Question at index ${idx} has incorrect id. Expected ${qNum}, found ${q.id}`);
    }
    if (!q.text || !q.text.zh || !q.text.en) {
      throw new Error(`Question ${qNum} is missing text.zh or text.en.`);
    }

    // 選項可以是物件(options.a)或陣列,但都必須是 object 型別
    const options = q.options;
    if (!options || typeof options !== 'object') {
      throw new Error(`Question ${qNum} options must be an object map or an array.`);
    }

    // 逐一檢查 a/b/c/d 四個選項是否都存在且格式正確
    optionKeys.forEach((optKey) => {
      // 取出這個選項:陣列就用 id 找,物件就直接用 key 取
      // Support both map options: options.a, and array options: options find opt.id == key
      let opt = null;
      if (Array.isArray(options)) {
        opt = options.find(o => o.id === optKey);
      } else {
        opt = options[optKey];
      }

      if (!opt) {
        throw new Error(`Question ${qNum} is missing option "${optKey}".`);
      }
      if (!opt.text || !opt.text.zh || !opt.text.en) {
        throw new Error(`Question ${qNum} option "${optKey}" is missing text.zh or text.en.`);
      }
      if (!opt.scores || typeof opt.scores !== 'object') {
        throw new Error(`Question ${qNum} option "${optKey}" must have a scores object.`);
      }

      // 檢查這個選項的每一個分數:維度代碼要合法、分數值要是數字
      // Validate scores
      for (const [dim, weight] of Object.entries(opt.scores)) {
        // 分數的維度代碼必須是上面 validDimensions 裡的其中一個
        if (!validDimensions.includes(dim)) {
          throw new Error(`Question ${qNum} option "${optKey}" has invalid score dimension "${dim}". Must be one of ${validDimensions.join(', ')}`);
        }
        if (typeof weight !== 'number') {
          throw new Error(`Question ${qNum} option "${optKey}" dimension "${dim}" weight must be a number.`);
        }
      }
    });
  });

  logSuccess('questions.yaml is valid (exactly 12 questions with balanced options).');
}

// 驗證 results.yaml(結果檔):
// 確認剛好有 16 種人格結果,每種的代碼合法且不重複、四軸 16 種組合全部都有,
// 而且每種結果該有的文字(名稱、各段描述、3 個症狀)都齊全。
// 為什麼:四個面向各有 2 種,組合起來剛好 16 種,少一種使用者就可能拿不到結果。
function validateResults(rData) {
  // 同樣支援兩種寫法:最外層直接是陣列,或包在 { results: [...] } 裡面
  // Support both direct array and wrapped array
  const list = Array.isArray(rData) ? rData : rData.results;

  // 拿到的東西必須是陣列,否則格式就是錯的
  if (!Array.isArray(list)) {
    throw new Error('results.yaml must contain a top-level array or a "results" key with an array.');
  }

  // 結果數量必須剛好 16 種(對應 16 種人格組合)
  if (list.length !== 16) {
    throw new Error(`results.yaml must contain exactly 16 results. Found: ${list.length}`);
  }

  // foundCodes:記錄資料檔裡實際出現過的代碼(用來抓重複與漏缺)
  // validCodes:程式自動算出的「所有合法代碼」清單
  const foundCodes = new Set();
  const validCodes = new Set();
  
  // 用四組對立面向(每組 2 種)互相排列組合,自動產生全部 16 種合法代碼,
  // 例如 H/L × P/A × S/D × E/I → HPSE、HPSI、HPDE ... 共 16 組
  // Generate all possible 16 codes
  const d1 = ['H', 'L'];
  const d2 = ['P', 'A'];
  const d3 = ['S', 'D'];
  const d4 = ['E', 'I'];
  
  for (const c1 of d1) {
    for (const c2 of d2) {
      for (const c3 of d3) {
        for (const c4 of d4) {
          validCodes.add(`${c1}${c2}${c3}${c4}`);
        }
      }
    }
  }

  // 每種結果都必須具備這些文字段落,而且中英文都要有
  const textFields = [
    'summary', 'hidden_strength', 'main_risk', 'excuses', 
    'workaround', 'compatibility', 'cat_comment'
  ];

  // 逐筆檢查每一種結果
  list.forEach((res) => {
    // 取出代碼,先確認它存在
    const code = res.code;
    if (!code) {
      throw new Error('Found a result entry without a "code".');
    }
    // 代碼必須是 16 種合法組合之一
    if (!validCodes.has(code)) {
      throw new Error(`Invalid personality code: "${code}". Must be a valid 4-axis combination.`);
    }
    // 代碼不能重複出現(同一種人格只能定義一次)
    if (foundCodes.has(code)) {
      throw new Error(`Duplicate entry for personality code: "${code}".`);
    }
    // 通過檢查後,把這個代碼記下來,之後用來確認 16 種有沒有缺
    foundCodes.add(code);

    // 結果名稱也要中英文都有
    if (!res.name || !res.name.zh || !res.name.en) {
      throw new Error(`Result "${code}" is missing name.zh or name.en.`);
    }

    // 逐一檢查上面列出的每個文字段落,中英文缺一不可
    textFields.forEach((field) => {
      if (!res[field] || !res[field].zh || !res[field].en) {
        throw new Error(`Result "${code}" is missing "${field}.zh" or "${field}.en".`);
      }
    });

    // symptoms(症狀)必須是陣列,而且中英文都剛好 3 項
    if (!Array.isArray(res.symptoms.zh) || res.symptoms.zh.length !== 3) {
      throw new Error(`Result "${code}" symptoms.zh must be an array of exactly 3 items.`);
    }
    if (!Array.isArray(res.symptoms.en) || res.symptoms.en.length !== 3) {
      throw new Error(`Result "${code}" symptoms.en must be an array of exactly 3 items.`);
    }
  });

  // 最後再反過來確認:16 種合法代碼是不是每一種都有對應到的結果(不能漏)
  // Verify all 16 codes are covered
  for (const c of validCodes) {
    if (!foundCodes.has(c)) {
      throw new Error(`Missing personality type description for code: "${c}".`);
    }
  }

  logSuccess('results.yaml is valid (exactly 16 unique types covered with all text parameters).');
}

// 主流程:整支腳本的進入點。
// 依序檢查三個檔案是否存在 → 讀進來轉成物件 → 交給對應的 validate 函式驗證。
// 全部過關就印成功訊息並用代碼 0 結束;只要任一步丟出錯誤,
// 就被 catch 接住、印紅色錯誤訊息,並用代碼 1 結束(讓 CI 知道驗證失敗)。
function run() {
  try {
    console.log('Starting validation of YAML files...');
    
    // 先確認三個必要檔案都存在,缺檔就直接報錯
    if (!fs.existsSync(QUESTIONS_PATH)) throw new Error(`Missing questions file at ${QUESTIONS_PATH}`);
    if (!fs.existsSync(RESULTS_PATH)) throw new Error(`Missing results file at ${RESULTS_PATH}`);
    if (!fs.existsSync(UI_PATH)) throw new Error(`Missing UI file at ${UI_PATH}`);

    // 讀取 ui.yaml 並驗證介面文字
    const uiData = yaml.load(fs.readFileSync(UI_PATH, 'utf8'));
    validateUI(uiData);

    // 讀取 questions.yaml 並驗證題目
    const qData = yaml.load(fs.readFileSync(QUESTIONS_PATH, 'utf8'));
    validateQuestions(qData);

    // 讀取 results.yaml 並驗證結果
    const rData = yaml.load(fs.readFileSync(RESULTS_PATH, 'utf8'));
    validateResults(rData);

    // 三個檔案全部過關,印成功訊息並以 0(成功)結束程式
    logSuccess('All files successfully validated!');
    process.exit(0);
  } catch (err) {
    // 上面任何一步丟出的錯誤都會掉到這裡:印紅色錯誤,並以 1(失敗)結束程式
    logError(err.message);
    process.exit(1);
  }
}

// 直接執行主流程(這支腳本被 node 跑起來時就會開始驗證)
run();
