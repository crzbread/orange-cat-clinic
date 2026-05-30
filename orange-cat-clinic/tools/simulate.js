#!/usr/bin/env node
'use strict';

/*
 * Orange Cat Personality Clinic — scoring simulator.
 *
 * Loads config.yaml, questions.yaml, results.yaml and runs the EXACT scoring
 * algorithm used by assets/app.js and build.js's reachability assumptions:
 *
 *   poleTotals = {};
 *   for each chosen option: poleTotals[poleLetter] += weight
 *   for each axis IN ORDER engine,battery,navigation,containment:
 *     a = poleTotals[poleA]||0; b = poleTotals[poleB]||0
 *     letter = a>b ? poleA : b>a ? poleB : axisTieDefault
 *     append letter
 *   code = the 4 letters joined
 *
 * Usage:
 *   node tools/simulate.js                 # run the 3 built-in demos
 *   node tools/simulate.js '[0,1,2,...]'   # 12 option indices (0-3) as JSON
 */

// ===========================================================================
// 這個檔案在做什麼?
// ---------------------------------------------------------------------------
// 這是「橘貓性格診所」這個小測驗的「作答模擬腳本」(命令列工具)。
// 它會讀取 data 資料夾裡的三個設定檔(config / questions / results),
// 然後用「跟前端網頁 app.js 完全一樣」的計分演算法,把一組答案算成一個
// 四個字母的人格代碼(例如 ABCD),再去查出對應的結果名稱。
//
// 它的用途:讓工程師在「不用打開瀏覽器」的情況下,就能快速驗證計分邏輯、
// 或測試某一組答案會落在哪一種人格結果。
//
// 怎麼執行(在終端機輸入):
//   node tools/simulate.js                 -> 跑內建的 3 組示範答案
//   node tools/simulate.js '[0,1,2,...]'   -> 自己餵 12 個選項索引(0~3)的 JSON 陣列
// ===========================================================================

// 引入 Node.js 內建模組:fs 讀檔、path 處理路徑;yaml 是第三方套件,負責把
// .yaml 設定檔解析成 JavaScript 物件。
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// 設定資料檔所在的資料夾:從目前這個檔案的位置往上一層,再進到 data。
// __dirname 是「這支腳本所在的資料夾」,用它組路徑才不會受「在哪裡執行」影響。
const DATA_DIR = path.join(__dirname, '..', 'data');

// 小工具函式:給一個檔名,就把 data 資料夾裡那個 yaml 檔讀進來並解析成物件。
// 'utf8' 是指定用 UTF-8 文字編碼讀檔,讀出來才會是字串而不是 raw bytes。
function loadYaml(name) {
  return yaml.load(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

// 一次把三個設定檔載入記憶體,之後計分都直接用這三個變數:
// config = 軸線設定、questions = 12 道題目、results = 每個代碼對應的結果。
const config = loadYaml('config.yaml');
const questions = loadYaml('questions.yaml');
const results = loadYaml('results.yaml');

// 把 config 裡的軸線資料整理成自己要用的格式。
// 每條軸線有:id(名稱)、poles(兩個對立的字母,例如 [A, B])、
// default(平手時要選哪個字母)。
// 重點:這裡的「順序」很重要,必須照設定檔裡的固定順序,因為最後產生的代碼
// 是把每條軸線的字母「依序」串起來的。slice() 是複製一份 poles 陣列,避免動到原資料。
// Axis order + tie defaults come straight from config (fixed order on disk).
const AXES = config.axes.map((a) => ({
  id: a.id,
  poles: a.poles.slice(),
  default: a.default,
}));

// ---------------------------------------------------------------------------
// Scoring.
// ---------------------------------------------------------------------------

// 核心計分函式:把一組答案算成「四字母代碼」。
// answers:長度 12 的陣列,每個值是 0~3,代表那一題選了第幾個選項。
// 回傳:{ code(四字母代碼), poleTotals(每個字母累積的分數,方便除錯) }。
// answers: array length 12, each value 0-3 (chosen option index per question).
function score(answers) {
  // 先檢查輸入:必須是陣列,而且長度要剛好等於題目數量,否則直接拋錯。
  // 這種「先擋掉壞資料」的防呆寫法,可以避免後面算到一半才爆掉、難以追查。
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new Error(`answers must be an array of length ${questions.length}`);
  }

  // poleTotals 用來累積每個「字母(pole)」拿到的總分。
  // 例如 { A: 5, B: 3, C: 2, ... },key 是字母、value 是分數。
  const poleTotals = {};
  // 逐題累加分數:choice 是這一題選的選項索引,qi 是題目的索引(第幾題)。
  answers.forEach((choice, qi) => {
    const q = questions[qi];
    if (!q || !Array.isArray(q.options)) {
      throw new Error(`question at index ${qi} is malformed`);
    }
    // 從這一題的選項清單裡,取出使用者選的那一個選項。
    // 如果索引超出範圍、或這個選項沒有 score(計分)欄位,就視為無效答案而拋錯。
    const opt = q.options[choice];
    if (!opt || !opt.score) {
      throw new Error(`invalid option index ${choice} for question ${q.id}`);
    }
    // opt.score 長得像 { A: 2, C: 1 },代表這個選項要給 A 加 2 分、C 加 1 分。
    // 這裡把它的每個字母都累加到 poleTotals 裡。
    for (const pole of Object.keys(opt.score)) {
      poleTotals[pole] = (poleTotals[pole] || 0) + opt.score[pole];
    }
  });

  // 算完所有分數後,逐條軸線決定要選哪個字母,串成最後的代碼。
  let code = '';
  for (const axis of AXES) {
    // 取出這條軸線的兩個對立字母。
    const [poleA, poleB] = axis.poles;
    // 拿各自的累積分數;用 || 0 是因為某個字母如果完全沒被加過分,會是 undefined,
    // 這裡把它當成 0 來比較。
    const a = poleTotals[poleA] || 0;
    const b = poleTotals[poleB] || 0;
    // 比大小:誰分數高就選誰;如果剛好平手,就用設定檔指定的 default 字母。
    let letter;
    if (a > b) letter = poleA;
    else if (b > a) letter = poleB;
    else letter = axis.default;
    // 把這條軸線選出的字母接到代碼後面,四條軸線跑完就會得到四字母代碼。
    code += letter;
  }
  return { code, poleTotals };
}

// 輔助函式:把一組答案算出代碼後,「印一行好讀的結果」到終端機。
// label 是可選的前綴標籤(例如 demo-A),純粹方便辨識是哪一組。
function describe(answers, label) {
  const { code } = score(answers);
  // 用代碼去 results 查對應的人格結果。
  const result = results[code];
  // 組出要顯示的名稱:有查到結果就顯示「中文 / 英文」,查不到就給一句提示。
  // (有些代碼組合可能在資料裡沒有對應結果,所以這裡要防呆。)
  const name = result && result.name
    ? `${result.name.zh} / ${result.name.en}`
    : '(no result found for code)';
  // 有給 label 才加前綴,沒給就留空。
  const prefix = label ? `${label}: ` : '';
  // 最後印出一整行:[答案陣列] -> 代碼  人格名稱。
  console.log(`${prefix}[${answers.join(',')}] -> ${code}  ${name}`);
}

// ---------------------------------------------------------------------------
// Built-in demos: deliberately chosen to land on three DIFFERENT codes.
//
// Per-axis, questions appear in file order. We pick option indices to push
// each axis decisively toward a particular pole. The exact code each demo
// yields depends on which option index maps to which pole in the data, so we
// just choose three distinct, varied answer patterns and let the algorithm
// report the (different) codes. The simulator prints whatever the data scores.
// ---------------------------------------------------------------------------

// 內建的三組示範答案。當你不帶參數直接執行腳本時,就會跑這三組,
// 用來快速看看不同答題模式會落在哪些人格代碼。
// 每組都是一個 12 個元素的陣列,對應 12 道題各自選了第幾個選項。
const DEMOS = [
  // Demo A: "first option" on every question.
  { label: 'demo-A', answers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // Demo B: "last option" on every question.
  { label: 'demo-B', answers: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
  // Demo C: alternating middle picks.
  { label: 'demo-C', answers: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2] },
];

// 跑完上面三組示範,並把結果印出來。
function runDemos() {
  console.log('Built-in demos:');
  // 用 Set(集合,會自動去除重複)記錄總共產生了幾種「不同的」代碼。
  const codes = new Set();
  // 一組一組跑:算出代碼、記進 codes、再印出好讀的結果。
  // 用 try/catch 包起來,是怕某組資料有問題時,不要讓整個程式直接掛掉,
  // 而是印出錯誤訊息後繼續跑下一組。
  for (const d of DEMOS) {
    try {
      const { code } = score(d.answers);
      codes.add(code);
      describe(d.answers, d.label);
    } catch (e) {
      console.error(`${d.label}: ERROR ${e.message}`);
    }
  }
  // 如果產生的「不同代碼」數量比示範組數還少,代表有兩組以上撞到同一個結果。
  // 這支腳本希望三組示範能展示三種不同人格,所以這裡提醒開發者調整答案或資料。
  if (codes.size < DEMOS.length) {
    console.log(
      `\nNote: demos produced ${codes.size} distinct code(s) of ${DEMOS.length}. ` +
      'Adjust option indices or data so the built-in demos differ.'
    );
  }
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------

// 程式進入點:決定要跑「使用者自訂答案」還是「內建示範」。
function main() {
  // process.argv[2] 是命令列的第一個自訂參數(前兩個固定是 node 跟腳本路徑)。
  const arg = process.argv[2];
  // 有帶參數 -> 走自訂答案那條路;沒帶 -> 跑內建示範。
  if (arg) {
    let answers;
    // 把使用者傳進來的字串(像 '[0,1,2,...]')解析成真正的 JSON 陣列。
    // 解析失敗(格式打錯)就印錯誤並用非 0 的離開碼結束(代表執行失敗)。
    try {
      answers = JSON.parse(arg);
    } catch (e) {
      console.error(`Could not parse argv as JSON array: ${e.message}`);
      process.exit(1);
    }
    // 拿解析好的答案去算分並印結果;若計分過程出錯(例如長度不對)同樣報錯離開。
    try {
      describe(answers, 'input');
    } catch (e) {
      console.error(`Simulation error: ${e.message}`);
      process.exit(1);
    }
    return;
  }
  // 沒帶參數的情況:跑內建的三組示範。
  runDemos();
}

// 真正啟動程式。
main();
