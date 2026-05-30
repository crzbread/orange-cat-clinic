// ============================================================================
// 這個檔案在做什麼?
// 這是 AGV 版的「資料編譯腳本」。它會把 data/ 資料夾裡的三個 YAML 檔
// (題目 questions.yaml、結果 results.yaml、介面文字 ui.yaml)讀進來,
// 統一整理成固定的格式,最後輸出成一個 public/js/data.js 檔案。
// 這個 data.js 會把資料掛在瀏覽器的 window.CLINIC_DATA 上,供前端網頁直接使用。
// 簡單說:YAML(好給人編輯)→ 編譯 → data.js(好給網頁讀取)。
// 平常工程師只要改 YAML,再執行 npm run build 重跑這支腳本就好。
// ============================================================================

// 載入 Node.js 內建與第三方套件:
// fs 用來讀寫檔案、path 用來組合跨平台的檔案路徑、yaml 用來解析 YAML。
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

// 定義所有會用到的資料夾與檔案路徑。
// __dirname 是「這支腳本所在的資料夾」,用 '..' 往上一層再接到 data/ 與 public/js。
// 這樣不管在哪裡執行,路徑都會是正確的。
const DATA_DIR = path.join(__dirname, '..', 'data');
const OUT_DIR = path.join(__dirname, '..', 'public', 'js');
const QUESTIONS_PATH = path.join(DATA_DIR, 'questions.yaml');
const RESULTS_PATH = path.join(DATA_DIR, 'results.yaml');
const UI_PATH = path.join(DATA_DIR, 'ui.yaml');
const OUT_PATH = path.join(OUT_DIR, 'data.js');

// run() 是整支腳本的主流程,從讀檔、整理資料到寫出 data.js 都在這裡。
// 整段包在 try/catch 裡:只要中途出錯(例如 YAML 格式壞掉),就會跳到下面的 catch
// 印出紅色錯誤訊息並以失敗碼結束,讓 build 流程知道編譯失敗。
function run() {
  try {
    console.log('Compiling and normalizing YAML files into public/js/data.js...');

    // 確保輸出資料夾存在。如果 public/js 還沒被建立,就先建好(recursive 會連帶建立中間層資料夾),
    // 否則等一下要寫檔時會因為找不到資料夾而失敗。
    if (!fs.existsSync(OUT_DIR)) {
      fs.mkdirSync(OUT_DIR, { recursive: true });
    }

    // 把三個 YAML 檔讀進來並解析成 JavaScript 物件/陣列。
    // readFileSync 是「同步讀檔」(讀完才往下走),yaml.load 負責把文字轉成資料結構。
    const ui = yaml.load(fs.readFileSync(UI_PATH, 'utf8'));
    const questionsRaw = yaml.load(fs.readFileSync(QUESTIONS_PATH, 'utf8'));
    const resultsRaw = yaml.load(fs.readFileSync(RESULTS_PATH, 'utf8'));

    // 整理介面文字(UI):統一成「以 key 為主」的格式。
    // YAML 可能寫成兩種樣子:
    //   (A) 語言在最外層:{ zh: { title: '標題' }, en: { title: 'Title' } }
    //   (B) key 在最外層:{ title: { zh: '標題', en: 'Title' } }
    // 我們希望最後一律是 (B) 這種格式,方便前端用 key 直接拿到中英文。
    // 下面這段:如果偵測到是 (A) 語言優先的寫法,就把它「翻轉」成 (B)。
    const compiledUi = {};
    if (ui.zh && ui.en) {
      // 以中文(zh)的所有 key 為基準,逐一組出 { zh, en } 的結構。
      // 英文若某個 key 漏翻(ui.en[key] 不存在),就用中文當備援,避免出現空值。
      const allKeys = Object.keys(ui.zh);
      allKeys.forEach((key) => {
        compiledUi[key] = {
          zh: ui.zh[key],
          en: ui.en[key] || ui.zh[key]
        };
      });
    } else {
      // 已經是 (B) key 優先的格式,直接整包複製過來即可,不用翻轉。
      // It is already key-first
      Object.assign(compiledUi, ui);
    }

    // 整理題目(Questions):確保每題的選項一定是「4 個一組的陣列」,
    // 且每個選項都長得一樣:{ id, text, scores }。這樣前端就不必處理各種奇怪格式。
    //
    // 第一步:取得題目清單。YAML 可能直接是一個陣列,也可能包在 { questions: [...] } 裡,
    // 所以用 Array.isArray 判斷:是陣列就直接用,否則就取它的 .questions 屬性。
    const questionsList = Array.isArray(questionsRaw) ? questionsRaw : questionsRaw.questions;
    // 逐題處理:把每一題(q)轉成乾淨的格式。
    const compiledQuestions = questionsList.map((q) => {
      // 這題原始的選項資料,以及我們固定要產生的四個選項代號 a、b、c、d。
      const rawOptions = q.options;
      const optionKeys = ['a', 'b', 'c', 'd'];
      
      // 依序針對 a、b、c、d 四個代號,各自找出對應的選項資料。
      // 同樣地,原始選項可能是陣列或物件兩種寫法:
      //   - 陣列:用 find 依 id 找出符合的那個選項。
      //   - 物件:直接用 key(例如 rawOptions['a'])取出。
      const optionsArray = optionKeys.map((key) => {
        let opt = null;
        if (Array.isArray(rawOptions)) {
          opt = rawOptions.find(o => o.id === key);
        } else {
          opt = rawOptions[key];
        }

        // 回傳統一格式的選項:代號 id、顯示文字 text、各結果的計分 scores。
        return {
          id: key,
          text: opt.text,
          scores: opt.scores
        };
      });

      // 回傳整理好的一題:題目 id、題目文字 text,以及上面組好的四個選項。
      return {
        id: q.id,
        text: q.text,
        options: optionsArray
      };
    });

    // 整理結果(Results):做法和題目清單一樣,YAML 可能是陣列或包在 { results: [...] } 裡,
    // 這裡只負責「取出正確的清單」,內容本身不再額外加工。
    // Normalize Results
    const compiledResults = Array.isArray(resultsRaw) ? resultsRaw : resultsRaw.results;

    // 把三份整理好的資料合併成一個大物件,這就是最終要輸出給前端用的完整資料。
    const compiled = {
      ui: compiledUi,
      questions: compiledQuestions,
      results: compiledResults
    };

    // 組出最後要寫進 data.js 的文字內容。
    // 用樣板字串(反引號)把資料轉成 JS 程式碼:
    //   - JSON.stringify(compiled, null, 2) 把物件轉成有縮排、好閱讀的 JSON 文字。
    //   - 開頭兩行註解提醒大家「這是自動產生的檔案,不要直接手改」。
    //   - 最後把資料同時存進變數 CLINIC_DATA 並掛到 window 上,前端網頁就能直接讀取。
    const outputContent = `// AUTO-GENERATED FILE. DO NOT EDIT DIRECTLY.
// Edit YAML files under data/ and run 'npm run build' to regenerate.

var CLINIC_DATA = ${JSON.stringify(compiled, null, 2)};
window.CLINIC_DATA = CLINIC_DATA;
`;



    // 真正把組好的內容寫進 public/js/data.js。
    // 寫成功後印出綠色(\x1b[32m 是終端機的綠色色碼)的成功訊息,並以代碼 0 正常結束。
    fs.writeFileSync(OUT_PATH, outputContent, 'utf8');
    console.log(`\x1b[32m[COMPILE SUCCESS] Compiled and normalized data written to: ${OUT_PATH}\x1b[0m`);
    process.exit(0);
  } catch (err) {
    // 只要上面任何一步出錯,就會跳來這裡:印出紅色(\x1b[31m)錯誤訊息,
    // 並以代碼 1(非 0)結束,讓外層的 build 流程知道編譯失敗了。
    console.error(`\x1b[31m[COMPILE ERROR] ${err.message}\x1b[0m`);
    process.exit(1);
  }
}

// 最後一行:實際呼叫 run(),整支腳本就從這裡開始執行。
run();
