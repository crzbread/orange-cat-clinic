#!/usr/bin/env node
// ===========================================================================
// 這個檔案在做什麼?(給新手的整體說明)
// ---------------------------------------------------------------------------
// 這是「橘貓性格門診」這個小網站的「建置工具」(build tool),是用 Node.js
// 在命令列(terminal)執行的程式,不是給瀏覽器跑的。
//
// 它的完整流程很單純,分成三步:
//   1. 讀取 data/ 資料夾裡 4 個「人工手寫的 YAML 設定檔」
//      (config.yaml / ui.yaml / questions.yaml / results.yaml)。
//   2. 對這 4 個檔案做「嚴格驗證」:把所有錯誤一次蒐集起來
//      (不是一遇到錯就停),確保資料的形狀、欄位、數量都正確。
//   3. 如果完全沒有錯誤,就把這 4 份資料打包成 assets/data.js
//      (網站實際在用的執行檔)。如果有錯,就印出所有錯誤並中止。
//
// 為什麼要這樣做?因為 YAML 是人工編輯的,很容易打錯字、漏欄位、數量不對。
// 這個工具就像「資料的健康檢查」,在發佈前先把問題抓出來,避免壞掉的資料
// 流到網站上。
//
// 這個工具刻意「相依套件越少越好」:只用了 js-yaml(解析 YAML),其餘都是
// Node 內建模組(fs 讀寫檔案、path 處理路徑)。
// ===========================================================================
'use strict';

/*
 * Orange Cat Personality Clinic — build tool.
 *
 * Loads the 4 hand-edited YAML source files, validates EVERYTHING (collecting
 * all errors), and on success writes assets/data.js (the committed runtime
 * bundle the static site consumes). Dependency-light: only js-yaml + node
 * builtins (fs, path).
 *
 * Usage:
 *   node tools/build.js          # validate, then write assets/data.js
 *   node tools/build.js --check  # validate only, never write
 */

// 載入需要的模組:fs 用來讀寫檔案、path 用來組合跨平台的檔案路徑、
// yaml(js-yaml 套件)用來把 YAML 文字解析成 JavaScript 物件。
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// 計算幾個固定的路徑常數,之後整支程式都會用到:
// ROOT     = 專案根目錄(這個檔案在 tools/ 裡,往上一層 .. 就是根目錄)
// DATA_DIR = 放 4 個 YAML 來源檔的 data/ 資料夾
// OUT_FILE = 最後要產生的輸出檔 assets/data.js
const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const OUT_FILE = path.join(ROOT, 'assets', 'data.js');

// 判斷使用者執行時有沒有帶 --check 參數。
// 帶了 --check:只做驗證,絕不寫出檔案(常用於 CI 或提交前檢查)。
// 沒帶:驗證通過後會真的產生 assets/data.js。
const CHECK_ONLY = process.argv.includes('--check');

// ---------------------------------------------------------------------------
// Expected framework constants (the single source of truth for shape checks).
// ---------------------------------------------------------------------------

// AXIS_SPEC 是這個測驗框架的「唯一真相來源」(single source of truth)。
// 這個性格測驗有 4 個「軸線(axis)」,每個軸線有兩個對立的「極(pole)」,
// 各用一個英文字母代表;default 是平手(兩極分數一樣)時要採用的那一極。
// 例如 engine 軸的兩極是 B 和 T,平手時預設算成 T。
// 後面的驗證會拿實際的 YAML 跟這份規格逐一比對。
// Axes in fixed order with their two pole letters and tie default.
const AXIS_SPEC = [
  { id: 'engine', poles: ['B', 'T'], default: 'T' },
  { id: 'battery', poles: ['M', 'C'], default: 'C' },
  { id: 'navigation', poles: ['A', 'R'], default: 'A' },
  { id: 'containment', poles: ['K', 'S'], default: 'S' },
];
// 只取出 4 個軸線的 id 字串陣列,例如 ['engine','battery','navigation','containment']。
const AXIS_IDS = AXIS_SPEC.map((a) => a.id);

// 計算「16 種預期的結果代碼(code)」。
// 做法是把 4 個軸線的兩極做「笛卡兒積(cartesian product)」:
// 每個軸線各挑一極組合起來,2×2×2×2 = 16 種,例如 BMAK、BMAS、...、TCRS。
// 之後驗證 results.yaml 時,會檢查它的 key 是不是剛好這 16 種,不多也不少。
// Compute the 16 expected codes as the cartesian product in axis order.
function computeExpectedCodes() {
  let codes = [''];
  for (const axis of AXIS_SPEC) {
    const next = [];
    for (const prefix of codes) {
      for (const pole of axis.poles) {
        next.push(prefix + pole);
      }
    }
    codes = next;
  }
  return codes; // 2*2*2*2 = 16
}
// 先算好 16 種代碼,並另外做一份 Set 版本。
// 用 Set 的原因:之後要頻繁判斷「某個代碼存不存在」,Set.has() 比陣列搜尋快很多。
const EXPECTED_CODES = computeExpectedCodes();
const EXPECTED_CODE_SET = new Set(EXPECTED_CODES);

// 把 4 個軸線、共 8 個極的字母全部攤平成一個陣列(例如 ['B','T','M','C',...])。
// 這 8 個字母必須互不重複,後面會用它來檢查有沒有撞字母。
// All 8 pole letters across the 4 axes; must be distinct.
const ALL_POLE_LETTERS = AXIS_SPEC.reduce((acc, a) => acc.concat(a.poles), []);

// ui.yaml 裡「一定要有」的所有介面文字 key 清單。
// 這些 key 對應到網站上各個按鈕、標題、提示文字等。驗證時會逐一確認它們
// 都存在,且每個都同時有中文(zh)與英文(en)。
const UI_REQUIRED_KEYS = [
  'app_title', 'app_subtitle', 'clinic_tagline', 'intro_body', 'disclaimer',
  'start_button', 'lang_label', 'lang_zh', 'lang_en',
  'question_progress', 'back_button', 'next_button', 'see_result_button',
  'result_heading', 'label_code', 'label_summary', 'label_symptoms',
  'label_hidden_strength', 'label_main_risk', 'label_excuses', 'label_workaround',
  'label_compatibility', 'label_pairs_with', 'label_clashes_with', 'label_examiner',
  'copy_button', 'copied_toast', 'restart_button', 'share_title', 'footer_note',
];

// ---------------------------------------------------------------------------
// Validation helpers.
// ---------------------------------------------------------------------------

// errors 是一個「全域的錯誤訊息清單」。
// 重點:這個工具的設計是「先把所有錯誤都蒐集起來」,不是一遇到錯就馬上停。
// 這樣使用者執行一次就能看到全部問題,而不是修一個、跑一次、再修下一個。
// err() 就是把一條錯誤訊息加進清單的小工具。
const errors = [];
function err(msg) {
  errors.push(msg);
}

// checkL10n 是整支程式最常用的小幫手:檢查一個「多語系(L10n)物件」。
// 因為網站要中英雙語,所以每段文字都長這樣:{ zh: '中文', en: 'English' }。
// 這個函式會確認:它是個物件,而且 zh 與 en 都是「非空白的字串」。
// 參數 loc 是已經組好的前綴(含檔名標籤),field 是欄位名,合起來變成
// 出錯時好讀的位置提示,例如 "[config] meta: title"。
// 回傳 true 代表通過、false 代表有問題(同時也已把錯誤訊息記進清單)。
// Generic L10n object check: must be an object with non-empty string zh & en.
// `loc` is the full prefix already including file tag, e.g. "[config] meta:".
function checkL10n(obj, loc, field) {
  const label = field ? `${loc} ${field}` : loc;
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    err(`${label} must have non-empty zh and en`);
    return false;
  }
  const okZh = typeof obj.zh === 'string' && obj.zh.trim() !== '';
  const okEn = typeof obj.en === 'string' && obj.en.trim() !== '';
  if (!okZh || !okEn) {
    err(`${label} must have non-empty zh and en`);
    return false;
  }
  return true;
}

// loadYaml 負責「安全地」讀取並解析 data/ 裡的一個 YAML 檔。
// 它把可能出錯的三種狀況都包起來,出錯時記一條錯誤並回傳 undefined,
// 而不是讓整支程式直接崩潰(throw):
//   1. 檔案讀不到(例如檔名打錯、檔案不存在)。
//   2. YAML 語法有誤,解析不出來。
//   3. 檔案是空的、沒有任何內容。
function loadYaml(fileName) {
  const full = path.join(DATA_DIR, fileName);
  let raw;
  try {
    raw = fs.readFileSync(full, 'utf8');
  } catch (e) {
    err(`[${fileName}] root: cannot read file (${e.message})`);
    return undefined;
  }
  let doc;
  try {
    doc = yaml.load(raw);
  } catch (e) {
    err(`[${fileName}] root: YAML parse error (${e.message})`);
    return undefined;
  }
  if (doc === undefined) {
    err(`[${fileName}] root: file is empty or contains no documents`);
    return undefined;
  }
  return doc;
}

// ---------------------------------------------------------------------------
// config.yaml validation.
// ---------------------------------------------------------------------------

// validateConfig:驗證 config.yaml。
// config.yaml 描述測驗的整體設定:標題/副標題(meta)、4 個軸線(axes)的
// 定義(id、兩極字母、名稱、各極名稱、平手預設極)。
// 這個函式會把它跟上面的 AXIS_SPEC 規格逐項比對,任何不符就記一條錯誤。
function validateConfig(config) {
  // 最外層必須是個「物件(mapping)」;不是的話後面都不用檢查了,直接 return。
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    err('[config] root: must be a mapping');
    return;
  }

  // meta:檢查標題與副標題,兩者都必須有中英文。
  // meta
  if (!config.meta || typeof config.meta !== 'object') {
    err('[config] meta: missing meta');
  } else {
    checkL10n(config.meta.title, '[config] meta:', 'title');
    checkL10n(config.meta.subtitle, '[config] meta:', 'subtitle');
  }

  // axes:必須是「剛好 4 個軸線、而且順序正確」的陣列。
  // 注意:如果根本不是陣列(連形狀都不對),就沒辦法逐軸檢查,直接 return;
  // 但若只是長度不對,還是會繼續往下對每個軸做檢查,盡量多報幾個錯。
  // axes
  const axes = config.axes;
  if (!Array.isArray(axes) || axes.length !== 4) {
    err('[config] axes: must have exactly 4 axes in order engine,battery,navigation,containment');
    // Without a well-formed axes array, skip per-axis checks.
    if (!Array.isArray(axes)) return;
  }

  // 逐一比對 4 個軸線:以 AXIS_SPEC 為基準,看實際 YAML 的第 i 個軸對不對。
  for (let i = 0; i < AXIS_SPEC.length; i++) {
    const spec = AXIS_SPEC[i];
    const axis = Array.isArray(axes) ? axes[i] : undefined;
    if (!axis || typeof axis !== 'object') {
      err(`[config] axes[${i}]: id must be ${spec.id}`);
      continue;
    }
    if (axis.id !== spec.id) {
      err(`[config] axes[${i}]: id must be ${spec.id}`);
    }
    // idTag 只是「拿來顯示在錯誤訊息裡」的軸線名稱;若 id 沒填就退而用規格的 id。
    const idTag = axis.id || spec.id;

    // poles:必須剛好是 2 個大寫英文字母,而且要跟規格裡的兩極字母完全一致。
    // poles: exactly 2 uppercase letters matching the spec.
    const poles = axis.poles;
    const polesOk = Array.isArray(poles) && poles.length === 2 &&
      poles.every((p) => typeof p === 'string' && /^[A-Z]$/.test(p));
    if (!polesOk) {
      err(`[config] ${idTag}: poles must be exactly 2 uppercase letters`);
    } else if (poles[0] !== spec.poles[0] || poles[1] !== spec.poles[1]) {
      err(`[config] ${idTag}: poles must be exactly 2 uppercase letters`);
    }

    // 軸線本身的顯示名稱,也要有中英文。
    // name L10n
    checkL10n(axis.name, `[config] ${idTag}:`, 'name');

    // poleNames:每一極各自的名稱。
    // 它的 key 必須剛好對上這個軸的兩極字母,而且每個名稱都要有中英文。
    // poleNames keys must match poles; each value L10n.
    const expectedPoleKeys = polesOk ? poles.slice() : spec.poles.slice();
    const poleNames = axis.poleNames;
    if (!poleNames || typeof poleNames !== 'object' || Array.isArray(poleNames)) {
      err(`[config] ${idTag}: poleNames keys must match poles`);
    } else {
      const keys = Object.keys(poleNames);
      const sameSet = keys.length === expectedPoleKeys.length &&
        expectedPoleKeys.every((k) => keys.includes(k));
      if (!sameSet) {
        err(`[config] ${idTag}: poleNames keys must match poles`);
      }
      for (const k of expectedPoleKeys) {
        checkL10n(poleNames[k], `[config] ${idTag}:`, `poleNames.${k}`);
      }
    }

    // default:平手時要採用的那一極。
    // 必須是這個軸兩極之一,而且要跟規格裡指定的預設極一致。
    // default must be one of poles (and match spec default).
    const validDefaults = polesOk ? poles : spec.poles;
    if (typeof axis.default !== 'string' || !validDefaults.includes(axis.default)) {
      err(`[config] ${idTag}: default must be one of poles`);
    } else if (axis.default !== spec.default) {
      err(`[config] ${idTag}: default must be one of poles`);
    }
  }

  // 最後檢查:4 個軸線、共 8 個極的字母必須「互不重複」。
  // 因為結果代碼是靠這些字母拼出來的,如果有兩個軸用到同一個字母就會混淆。
  // The 8 pole letters across the 4 axes must be distinct.
  const seen = new Set();
  let dup = false;
  for (const letter of ALL_POLE_LETTERS) {
    if (seen.has(letter)) dup = true;
    seen.add(letter);
  }
  if (dup || seen.size !== 8) {
    err('[config] axes: the 8 pole letters must be distinct');
  }
}

// ---------------------------------------------------------------------------
// ui.yaml validation.
// ---------------------------------------------------------------------------

// validateUi:驗證 ui.yaml(網站介面上所有的文字)。
// 先確認最外層是物件,再逐一檢查 UI_REQUIRED_KEYS 清單裡的每個 key:
// 必須存在、不是 null/undefined,而且都有中英文。
function validateUi(ui) {
  if (ui === null || typeof ui !== 'object' || Array.isArray(ui)) {
    err('[ui] root: must be a mapping');
    return;
  }
  for (const key of UI_REQUIRED_KEYS) {
    if (!(key in ui) || ui[key] === null || ui[key] === undefined) {
      err(`[ui] ${key}: missing required key`);
      continue;
    }
    checkL10n(ui[key], `[ui] ${key}:`, '');
  }

  // 特別檢查 question_progress(像「第 {n} 題 / 共 {total} 題」這種進度文字)。
  // 它中英文版本都必須含有 {n} 和 {total} 這兩個佔位符,網站才能把實際題號
  // 填進去。少了任何一個,顯示出來就會怪怪的,所以這裡單獨把關。
  // question_progress must contain {n} and {total} in both langs.
  const qp = ui.question_progress;
  if (qp && typeof qp === 'object' && !Array.isArray(qp)) {
    const zh = typeof qp.zh === 'string' ? qp.zh : '';
    const en = typeof qp.en === 'string' ? qp.en : '';
    const ok = zh.includes('{n}') && zh.includes('{total}') &&
      en.includes('{n}') && en.includes('{total}');
    if (!ok) {
      err('[ui] question_progress: zh/en must contain {n} and {total}');
    }
  }
}

// ---------------------------------------------------------------------------
// questions.yaml validation.
// ---------------------------------------------------------------------------

// validateQuestions:驗證 questions.yaml(測驗的題目)。
// 規則很明確:總共必須剛好 12 題,且每個軸線各 3 題(4 軸 × 3 = 12)。
// 每一題還有它自己的細部規則,下面會逐題檢查。
function validateQuestions(questions) {
  if (!Array.isArray(questions)) {
    err('[questions] root: must have exactly 12 questions');
    return;
  }
  if (questions.length !== 12) {
    err('[questions] root: must have exactly 12 questions');
  }

  // seenIds:記錄已出現過的題目 id,用來抓重複。
  // axisCounts:統計每個軸線各有幾題,最後要確認每軸剛好 3 題。
  // (用 Object.create(null) 建立「乾淨的」物件,避免和內建屬性名撞到。)
  const seenIds = new Set();
  const axisCounts = Object.create(null);
  for (const id of AXIS_IDS) axisCounts[id] = 0;

  // 逐題檢查。idx 是從 0 開始的索引。
  questions.forEach((q, idx) => {
    // 防呆:如果這一題不是正常物件,就退而用空物件 {},避免後面存取欄位時報錯。
    // tag 是錯誤訊息會用到的題目標籤;若沒有 id,就用第幾題(#1、#2…)代替。
    const item = q && typeof q === 'object' && !Array.isArray(q) ? q : {};
    const id = typeof item.id === 'string' ? item.id : `#${idx + 1}`;
    const tag = `[questions] ${id}`;

    // id 必須存在、非空白,而且不能跟前面的題目重複。
    // id present, unique.
    if (typeof item.id !== 'string' || item.id.trim() === '' || seenIds.has(item.id)) {
      err(`${tag}: id missing or duplicate`);
    }
    if (typeof item.id === 'string') seenIds.add(item.id);

    // axis:這題屬於哪個軸線,必須是 4 個合法軸線之一。
    // 合法時就把該軸的題數 +1(最後要驗證每軸剛好 3 題)。
    // axis valid.
    const axisId = item.axis;
    const axisSpec = AXIS_SPEC.find((a) => a.id === axisId);
    if (!axisSpec) {
      err(`${tag}: axis must be one of engine,battery,navigation,containment`);
    } else {
      axisCounts[axisId] += 1;
    }

    // 題目文字必須有中英文。
    // text L10n.
    checkL10n(item.text, `${tag}:`, 'text');

    // options:每題必須剛好有 4 個選項。
    // options.
    const options = item.options;
    if (!Array.isArray(options) || options.length !== 4) {
      err(`${tag}: must have exactly 4 options`);
    }

    // polesCovered:記錄這題的 4 個選項總共「打到」了哪幾極。
    // 稍後要確認這個軸的兩極都至少被某個選項涵蓋到。
    const polesCovered = new Set();
    if (Array.isArray(options)) {
      options.forEach((opt, oi) => {
        const optTag = `${tag} opt${oi + 1}`;
        // 同樣防呆:選項不是正常物件就退用空物件。並檢查選項文字要有中英文。
        const o = opt && typeof opt === 'object' && !Array.isArray(opt) ? opt : {};
        checkL10n(o.text, `${optTag}:`, 'text');

        // score:這個選項的計分。規則嚴格——
        //   - 必須剛好只有「1 個」極的 key(keys.length === 1)。
        //   - 那一極必須屬於這題所在的軸線。
        //   - 權重(weight)只能是 1 或 2。
        // 任何一條不符就記錯並 return(跳過這個選項剩下的檢查)。
        // score: exactly one pole key with weight in {1,2}, pole must belong
        // to this question's axis.
        const score = o.score;
        if (!score || typeof score !== 'object' || Array.isArray(score)) {
          err(`${optTag}: score must be one pole of axis with weight 1 or 2`);
          return;
        }
        const keys = Object.keys(score);
        if (keys.length !== 1) {
          err(`${optTag}: score must be one pole of axis with weight 1 or 2`);
          return;
        }
        const poleKey = keys[0];
        const weight = score[poleKey];
        const weightOk = weight === 1 || weight === 2;
        const poleOk = axisSpec ? axisSpec.poles.includes(poleKey) : false;
        if (!weightOk || !poleOk) {
          err(`${optTag}: score must be one pole of axis with weight 1 or 2`);
          return;
        }
        polesCovered.add(poleKey);
      });
    }

    // 這題的軸線有兩極,4 個選項裡必須兩極都至少出現一次。
    // 否則玩家不管怎麼選,某一極永遠拿不到分,這題就沒有鑑別力了。
    // Both axis poles must appear at least once across the 4 options.
    if (axisSpec) {
      const [pa, pb] = axisSpec.poles;
      if (!polesCovered.has(pa) || !polesCovered.has(pb)) {
        err(`${tag}: both poles ${pa}/${pb} must appear in options`);
      }
    }
  });

  // 所有題目都跑完後,最後驗證:每個軸線都必須剛好有 3 題。
  // Exactly 3 questions per axis.
  for (const axis of AXIS_SPEC) {
    if (axisCounts[axis.id] !== 3) {
      err(`[questions] axis ${axis.id}: must have exactly 3 questions`);
    }
  }
}

// ---------------------------------------------------------------------------
// results.yaml validation.
// ---------------------------------------------------------------------------

// validateResults:驗證 results.yaml(16 種人格結果的內容)。
// 它是一個物件,key 必須剛好是前面算出來的 16 種代碼(BMAK、TCRS…),
// 每個代碼底下又有一整組欄位(名稱、摘要、症狀、相容性…)要逐一檢查。
function validateResults(results) {
  if (results === null || typeof results !== 'object' || Array.isArray(results)) {
    err('[results] root: keys must be exactly the 16 codes');
    return;
  }

  const keys = Object.keys(results);
  const keySet = new Set(keys);

  // keysMismatch 是個旗標,只要 key 數量不對、或出現多餘/缺漏的代碼,就設成 true。
  // 先用「數量是否等於 16」做初步判斷,接著下面再細查多了什麼、少了什麼。
  // Detect overall shape mismatch.
  let keysMismatch = keys.length !== EXPECTED_CODES.length;

  // 找出「多餘或不認識」的代碼:實際有、但不在預期 16 種裡的。
  // Unknown / extra codes.
  for (const k of keys) {
    if (!EXPECTED_CODE_SET.has(k)) {
      err(`[results] ${k}: unknown/duplicate code`);
      keysMismatch = true;
    }
  }
  // 找出「缺漏」的代碼:預期 16 種裡有、但實際檔案缺了的。
  // Missing codes.
  for (const code of EXPECTED_CODES) {
    if (!keySet.has(code)) {
      err(`[results] root: missing code ${code}`);
      keysMismatch = true;
    }
  }
  if (keysMismatch) {
    err('[results] root: keys must be exactly the 16 codes');
  }

  // 逐一檢查每個代碼底下的詳細欄位(只檢查「認得的」代碼,缺的就跳過)。
  // Per-code field validation (only for recognized codes).
  for (const code of EXPECTED_CODES) {
    if (!keySet.has(code)) continue;
    const r = results[code];
    const tag = `[results] ${code}`;
    if (!r || typeof r !== 'object' || Array.isArray(r)) {
      err(`${tag}: must be a mapping`);
      continue;
    }

    // 名稱與摘要:都必須有中英文。
    checkL10n(r.name, `${tag}:`, 'name');
    checkL10n(r.summary, `${tag}:`, 'summary');

    // symptoms(症狀):必須是 3 到 5 個項目的陣列,每個項目都要有中英文。
    // symptoms: array of 3-5 L10n.
    if (!Array.isArray(r.symptoms) || r.symptoms.length < 3 || r.symptoms.length > 5) {
      err(`${tag}: symptoms must have 3-5 items`);
    }
    if (Array.isArray(r.symptoms)) {
      r.symptoms.forEach((s, i) => checkL10n(s, `${tag}:`, `symptoms[${i}]`));
    }

    // 隱藏優點與主要風險:都必須有中英文。
    checkL10n(r.hidden_strength, `${tag}:`, 'hidden_strength');
    checkL10n(r.main_risk, `${tag}:`, 'main_risk');

    // common_excuses(常見藉口):必須是 2 到 4 個項目的陣列,每項都要有中英文。
    // common_excuses: array of 2-4 L10n.
    if (!Array.isArray(r.common_excuses) || r.common_excuses.length < 2 || r.common_excuses.length > 4) {
      err(`${tag}: common_excuses must have 2-4 items`);
    }
    if (Array.isArray(r.common_excuses)) {
      r.common_excuses.forEach((e, i) => checkL10n(e, `${tag}:`, `common_excuses[${i}]`));
    }

    // 解法/變通方式:必須有中英文。
    checkL10n(r.workaround, `${tag}:`, 'workaround');

    // compatibility(相容性):描述這個人格跟哪種人格「合拍」或「不合」。
    //   - pairs_with:速配的代碼,必須是合法代碼、而且不能是自己。
    //   - clashes_with:相剋的代碼,同樣必須合法且不能是自己。
    //   - note:額外說明文字,要有中英文。
    // compatibility.
    const comp = r.compatibility;
    if (!comp || typeof comp !== 'object' || Array.isArray(comp)) {
      err(`${tag}: compatibility must be a mapping`);
    } else {
      const pw = comp.pairs_with;
      const cw = comp.clashes_with;
      if (typeof pw !== 'string' || !EXPECTED_CODE_SET.has(pw) || pw === code) {
        err(`${tag}: pairs_with must be a different valid code`);
      }
      if (typeof cw !== 'string' || !EXPECTED_CODE_SET.has(cw) || cw === code) {
        err(`${tag}: clashes_with must be a different valid code`);
      }
      checkL10n(comp.note, `${tag}:`, 'compatibility.note');
    }

    // 主考官評語:必須有中英文。
    checkL10n(r.examiner_comment, `${tag}:`, 'examiner_comment');
  }
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------

// main:整支工具的進入點,把上面所有步驟串起來。
function main() {
  // 步驟一:把 4 個 YAML 來源檔都讀進來。讀不到的會回傳 undefined。
  const config = loadYaml('config.yaml');
  const ui = loadYaml('ui.yaml');
  const questions = loadYaml('questions.yaml');
  const results = loadYaml('results.yaml');

  // 步驟二:對每個成功載入的檔案做驗證(undefined 的就跳過,錯誤已記在前面)。
  if (config !== undefined) validateConfig(config);
  if (ui !== undefined) validateUi(ui);
  if (questions !== undefined) validateQuestions(questions);
  if (results !== undefined) validateResults(results);

  // 步驟三:如果蒐集到任何錯誤,就把全部印出來,並以「非零結束碼」中止程式。
  // exit code 1 對 CI/腳本來說代表「失敗」,這樣自動化流程才能擋下壞掉的資料。
  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):\n`);
    for (const e of errors) console.error('  ' + e);
    process.exit(1);
  }

  // 走到這裡代表驗證全部通過。若是 --check 模式,任務完成、不寫檔,直接結束。
  if (CHECK_ONLY) {
    console.log('Validation passed. (--check: no output written.)');
    return;
  }

  // 步驟四:把 4 份資料合併成一個物件,準備寫出成網站要用的 data.js。
  // Build the runtime bundle.
  const dataObj = { config, ui, questions, results };
  // 把資料物件轉成漂亮排版的 JSON 字串(縮排 2 格,方便日後 diff 比對)。
  const json = JSON.stringify(dataObj, null, 2);
  // 組出最終要輸出的 JS 檔內容。重點是讓它「在瀏覽器和 Node 兩種環境都能用」:
  //   - 先宣告全域變數 CLINIC_DATA。
  //   - 若在瀏覽器(有 window),掛到 window.CLINIC_DATA 供網頁取用。
  //   - 若在 Node(有 module),用 module.exports 匯出供測試或其他腳本載入。
  const out =
    'var CLINIC_DATA = ' + json + ';\n' +
    "if (typeof window !== 'undefined') window.CLINIC_DATA = CLINIC_DATA;\n" +
    "if (typeof module !== 'undefined') module.exports = CLINIC_DATA;\n";

  // 確保輸出資料夾存在(recursive: true 代表連同缺少的上層資料夾一起建),
  // 然後把組好的內容寫進 assets/data.js。
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, out, 'utf8');

  // 步驟五:印出一份建置摘要,讓人一眼看出產出的內容大小與題目分佈。
  // 這裡先算出每個軸線各有幾題,組成像 "engine=3, battery=3, ..." 的字串。
  // Per-axis question counts for the summary.
  const axisCounts = AXIS_IDS.map((id) => {
    const n = questions.filter((q) => q && q.axis === id).length;
    return `${id}=${n}`;
  }).join(', ');

  // 算出輸出檔的位元組大小(用 byteLength 才能正確計算含中文等多位元組字元)。
  const bytes = Buffer.byteLength(out, 'utf8');
  console.log('Build OK.');
  console.log(`  questions: ${questions.length}`);
  console.log(`  per-axis : ${axisCounts}`);
  console.log(`  results  : ${Object.keys(results).length}`);
  console.log(`  output   : ${path.relative(ROOT, OUT_FILE)} (${bytes} bytes)`);
}

// 啟動整個流程。這一行是整支程式真正開始執行的地方。
main();
