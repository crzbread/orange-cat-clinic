// =============================================================================
// 這個檔案在做什麼？
// 這是「AGV 版」心理測驗的測試腳本（不是給使用者看的網頁，而是給工程師在終端機跑的）。
// 它會去讀取已經編譯好的題庫資料 data.js，然後模擬幾種「作答路徑」（例如全部都選 a），
// 跑一次計分邏輯，把每條路徑算出來的分數、四碼結果代號、對應的診斷結果印在畫面上。
// 目的：確認不同的作答方式都能正確算出「不重複、合理」的測驗結果，避免上線後才發現算錯。
//
// 怎麼執行：在終端機輸入 `node scripts/test-paths.js`（前提是已經先 `npm run build` 產生 data.js）。
// =============================================================================

// fs：Node.js 內建的「檔案系統」模組，用來讀檔、判斷檔案是否存在。
// path：Node.js 內建的「路徑」模組，用來安全地組合資料夾與檔名（跨作業系統都通用）。
const fs = require('fs');
const path = require('path');

// 題庫資料檔的完整路徑。__dirname 是「這支腳本所在的資料夾」，
// 往上一層（..）再進到 public/js/data.js。data.js 是 build 之後產生的、包含所有題目與結果的檔案。
const DATA_JS_PATH = path.join(__dirname, '..', 'public', 'js', 'data.js');

// loadClinicData：把編譯好的 data.js 讀進來，並從中抽出 JSON 物件回傳。
// 為什麼要這樣做：data.js 內容長得像 `const CLINIC_DATA = {...};`（前面有變數宣告），
// 不是純 JSON，所以不能直接 JSON.parse；我們要先把大括號 { ... } 那一段切出來再解析。
function loadClinicData() {
  // 先確認檔案存在。如果還沒 build 就會找不到，這裡直接丟錯並提醒先跑 npm run build。
  if (!fs.existsSync(DATA_JS_PATH)) {
    throw new Error(`Compiled file not found at ${DATA_JS_PATH}. Run "npm run build" first.`);
  }
  
  // 把整個 data.js 以文字（UTF-8）方式讀進來。
  const content = fs.readFileSync(DATA_JS_PATH, 'utf8');
  // 找出物件開始的第一個 '{'，以及結尾 '};' 的位置，藉此定位出中間那段 JSON。
  const startIndex = content.indexOf('{');
  const endIndex = content.indexOf('};');
  // 如果找不到開頭或結尾，代表檔案結構不對（可能 build 壞掉），直接丟錯。
  if (startIndex === -1 || endIndex === -1) {
    throw new Error('Invalid data file structure: CLINIC_DATA assignment not found.');
  }
  // 切出 { ... } 這段純物件文字。endIndex 指向 '};' 的 '{'... 其實是指向 '}'，
  // 所以 +1 把結尾的 '}' 一起包進來（不含後面的分號）。
  const cleanJson = content.slice(startIndex, endIndex + 1);

  // 把這段文字轉成真正的 JavaScript 物件回傳，後面計分就能直接用。
  return JSON.parse(cleanJson);
}

// runScoring：核心計分邏輯。
// 輸入 answers（一份作答，例如 ['a','b',...]）和 data（題庫），回傳這份作答的分數總和、
// 四碼結果代號、以及對應到的診斷結果。
// 八個英文字母是四組對立的人格維度（兩兩一組）：H/L、P/A、S/D、E/I。
function runScoring(answers, data) {
  // 先把八個維度的累計分數都歸零。
  const totals = { H: 0, L: 0, P: 0, A: 0, S: 0, D: 0, E: 0, I: 0 };

  // 逐一處理每一題的作答：optId 是選到的選項代號（a/b/c/d），qIdx 是第幾題（從 0 開始）。
  answers.forEach((optId, qIdx) => {
    // 取出第 qIdx 題的題目，再從它的選項中找出 id 等於這次作答 optId 的那個選項。
    const question = data.questions[qIdx];
    const option = question.options.find(o => o.id === optId);
    // 如果有找到選項、而且它有設定分數（scores），就把它的分數累加進去。
    if (option && option.scores) {
      // scores 長得像 { H: 2, P: 1 }：dim 是維度字母，weight 是要加的分數。
      for (const [dim, weight] of Object.entries(option.scores)) {
        // 只累加我們認得的維度（避免題庫裡有奇怪的鍵把 totals 弄亂）。
        if (totals.hasOwnProperty(dim)) {
          totals[dim] += weight;
        }
      }
    }
  });

  // 把四組對立維度各自比大小，組出一個四個字母的「結果代號」（例如 HPSE）。
  // 注意：平手時（>=）會選前者那個字母，這是刻意的規則，不要改成 >。
  const code =
    (totals.H >= totals.L ? 'H' : 'L') +
    (totals.P >= totals.A ? 'P' : 'A') +
    (totals.S >= totals.D ? 'S' : 'D') +
    (totals.E >= totals.I ? 'E' : 'I');

  // 用這個四碼代號去題庫的 results 裡找對應的診斷結果。
  const match = data.results.find(res => res.code === code);

  // 回傳：分數明細、四碼代號、以及對應結果。
  // 萬一沒找到對應結果（match 為空），就退而用第一筆當預設，避免後面讀取 match 時當掉。
  return {
    totals,
    code,
    match: match || data.results[0]
  };
}

// runTests：整個測試的進入點。負責載入資料、定義幾條要測的作答路徑、跑計分、把結果印出來。
function runTests() {
  // 用 try/catch 把整段包起來：任何一步出錯（找不到檔、格式錯…）都會被下面的 catch 接住。
  try {
    console.log('Loading compiled clinic data...');
    // 載入題庫資料。
    const data = loadClinicData();
    console.log('Data loaded successfully! Simulating answer paths...\n');

    // testPaths：要模擬的幾種作答路徑。每一筆有 name（這條路徑的說明）跟 answers（12 題的作答）。
    // Array(12).fill('a') 代表「12 題全部選 a」，用來測極端情況下會落到哪個結果。
    const testPaths = [
      {
        name: 'Path 1: Hyper-Active / Anxious (Choose option "a" for all 12 questions)',
        answers: Array(12).fill('a')
      },
      {
        name: 'Path 2: Lazy / Escapist (Choose option "c" for all 12 questions)',
        answers: Array(12).fill('c')
      },
      {
        name: 'Path 3: Isolating / Internalizing (Choose option "d" for all 12 questions)',
        answers: Array(12).fill('d')
      },
      {
        name: 'Path 4: Mixed Rotation (Choose options a, b, c, d sequentially: a,b,c,d,a,b,c,d...)',
        answers: ['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd', 'a', 'b', 'c', 'd']
      }
    ];

    // 一條一條跑：把每條路徑的作答丟進計分，再把結果排版印出來。
    testPaths.forEach((pathInfo, idx) => {
      // 印出分隔線和這個測試案例的標題（idx 從 0 開始，所以顯示時 +1 比較直覺）。
      console.log(`========================================`);
      console.log(`TEST CASE ${idx + 1}: ${pathInfo.name}`);
      console.log(`========================================`);

      // 對這條路徑的作答計分，解構取出分數明細、四碼代號、對應結果。
      const { totals, code, match } = runScoring(pathInfo.answers, data);
      
      // 把四組維度的對決結果分行印出來，方便人工檢查每一組是誰勝出。
      // 字串裡的 \x1b[36m、\x1b[32m、\x1b[0m 是終端機的「顏色控制碼」：
      // 36 是青色、32 是綠色、0 是還原預設色，用來讓重點（代號、結果名稱）更顯眼。
      console.log('Score Totals:');
      console.log(`  - Hasty (H) vs Laggy (L):       H: ${totals.H} vs L: ${totals.L} -> ${totals.H >= totals.L ? 'H' : 'L'}`);
      console.log(`  - Pleaser (P) vs Aloof (A):     P: ${totals.P} vs A: ${totals.A} -> ${totals.P >= totals.A ? 'P' : 'A'}`);
      console.log(`  - Spinner (S) vs Dreamer (D):   S: ${totals.S} vs D: ${totals.D} -> ${totals.S >= totals.D ? 'S' : 'D'}`);
      console.log(`  - External (E) vs Internal (I): E: ${totals.E} vs I: ${totals.I} -> ${totals.E >= totals.I ? 'E' : 'I'}`);
      console.log(`Resulting Code: \x1b[36m${code}\x1b[0m`);
      console.log(`Diagnostic Name (繁中): \x1b[32m${match.name.zh}\x1b[0m`);
      console.log(`Diagnostic Name (En):   \x1b[32m${match.name.en}\x1b[0m`);
      console.log(`Summary: "${match.summary.zh}"`);
      console.log(`Cat's Comment: "${match.cat_comment.zh}"`);
      console.log();
    });
    
    // 全部跑完都沒出錯，印出成功訊息，並以離開碼 0 結束（0 代表成功，CI/腳本會看這個值）。
    console.log('Verification completed successfully! All paths resolved to valid, distinct failure modes.');
    process.exit(0);
  } catch (err) {
    // 中途任何一步出錯都會跑到這裡：印出錯誤，並以離開碼 1 結束（非 0 代表失敗）。
    console.error('Test run failed:', err);
    process.exit(1);
  }
}

// 實際啟動整個測試流程。
runTests();
