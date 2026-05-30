// ============================================================================
// 這個檔案在做什麼?
// ----------------------------------------------------------------------------
// 這是 CODEX 版的「資料產生與驗證」腳本。整個測驗(問卷)的內容都寫在 data/
// 資料夾底下的幾個 YAML 檔(設定檔 config、介面文字 ui、題目 questions、
// 結果 results)。這支腳本會做兩件事:
//   1. 先「驗證」這些 YAML 內容是否符合規格(例如:一定要有 4 個維度、
//      12 道題、16 種結果、每段文字都要同時有繁中與英文…)。若有任何錯誤,
//      就把錯誤全部印出來,並用 exit code 1 結束(讓 CI / 建置流程知道失敗)。
//   2. 驗證通過後,把這些資料整理成一份物件,輸出成前端可直接 import 的
//      src/data.generated.js 以及 src/data.generated.json 兩個檔案。
//
// 小提醒:加上 --validate-only 參數時,只做驗證、不產生檔案(方便在 CI 只檢查)。
// ============================================================================

// 載入 Node 內建的檔案系統(fs)與路徑(path)模組,以及第三方的 YAML 解析套件。
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

// root:目前執行指令的工作目錄(通常就是專案根目錄),後面所有檔案路徑都從這裡接。
const root = process.cwd();
// validateOnly:有沒有帶 --validate-only 參數。為 true 時只驗證、不寫出檔案。
const validateOnly = process.argv.includes("--validate-only");
// locales:本專案支援的語系,順序固定為「繁體中文、英文」,後面很多檢查都靠它。
const locales = ["zh-Hant", "en"];
// requiredUiKeys:介面(ui.yaml)裡「一定要有」的所有文字欄位清單。
// 後面會逐一檢查每個欄位是否存在、而且繁中與英文都有填。少一個就報錯。
const requiredUiKeys = [
  "languageLabel",
  "landingEyebrow",
  "landingTitle",
  "landingIntro",
  "examinerTitle",
  "examinerLine",
  "startButton",
  "progressLabel",
  "progressNote",
  "backButton",
  "nextButton",
  "resultButton",
  "incompleteMessage",
  "resultHeader",
  "resultSubhead",
  "scoreTitle",
  "symptoms",
  "hiddenStrength",
  "mainRisk",
  "commonExcuses",
  "workaround",
  "compatibility",
  "examinerComment",
  "copyButton",
  "copiedButton",
  "copyFailed",
  "restartButton",
  "footer",
  "copyTemplate"
];
// resultFields:每一筆「測驗結果」(results.yaml)都必須具備的欄位清單。
// 例如名稱、摘要、症狀、隱藏優勢…等。後面會逐筆結果檢查這些欄位是否齊全。
const resultFields = [
  "name",
  "summary",
  "symptoms",
  "hiddenStrength",
  "mainRisk",
  "commonExcuses",
  "workaround",
  "compatibility",
  "examinerComment"
];

// readYaml:小工具,給一個相對路徑,讀取該 YAML 檔並解析成 JavaScript 物件回傳。
// (path.join 會把工作目錄 root 和檔名接成完整路徑;讀檔時指定 utf8 編碼以正確處理中文。)
function readYaml(file) {
  const fullPath = path.join(root, file);
  return YAML.parse(fs.readFileSync(fullPath, "utf8"));
}

// fail:統一的「記錄一筆錯誤」工具。把「出錯的位置(pathName)」加上「錯誤訊息」
// 組成一行字串,推進共用的 errors 陣列。注意:這裡只是記下來,不會中斷程式,
// 所以一次跑下來可以蒐集到「所有」錯誤,而不是遇到第一個就停。
function fail(errors, pathName, message) {
  errors.push(`${pathName}: ${message}`);
}

// assertLocalized:檢查某個欄位是不是「合格的多語系物件」。
// 我們規定多語系文字長這樣:{ "zh-Hant": "中文", "en": "English" }。
// 這個函式會確認:(1) 它是物件、(2) 繁中與英文兩個語系都有填、而且不是空字串。
// options.array 為 true 時,代表這個欄位的內容應該是「字串陣列」(例如症狀清單),
// 此時改為檢查陣列非空、且每個元素都是非空字串。
function assertLocalized(errors, value, pathName, options = {}) {
  // 先擋掉「根本不是物件」的情況(null、字串、陣列都不合格)。
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(errors, pathName, "Expected localized object with zh-Hant and en.");
    return;
  }

  // 逐一檢查「繁中、英文」兩個語系內容是否都正確。
  locales.forEach((locale) => {
    const text = value[locale];
    // 情況一:這個欄位預期是「陣列」(例如多條症狀)。
    if (options.array) {
      if (!Array.isArray(text) || text.length === 0) {
        fail(errors, `${pathName}.${locale}`, "Expected a non-empty array.");
        return;
      }
      // 陣列裡的每一項都必須是「去掉前後空白後仍非空」的字串。
      text.forEach((item, index) => {
        if (typeof item !== "string" || item.trim() === "") {
          fail(errors, `${pathName}.${locale}[${index}]`, "Expected a non-empty string.");
        }
      });
      return;
    }

    // 情況二:一般欄位,內容必須是「去掉前後空白後仍非空」的字串。
    if (typeof text !== "string" || text.trim() === "") {
      fail(errors, `${pathName}.${locale}`, "Expected a non-empty string.");
    }
  });

  // 反過來再檢查一次:物件裡「不該出現」我們不支援的語系(例如打錯成 zh-Hans、jp)。
  Object.keys(value).forEach((locale) => {
    if (!locales.includes(locale)) {
      fail(errors, `${pathName}.${locale}`, `Unsupported locale "${locale}".`);
    }
  });
}

// placeholders:從一段文字裡找出所有「{變數名}」這種佔位符,回傳排序過的變數名陣列。
// 例如 "第 {current}/{total} 題" 會回傳 ["current", "total"]。
// (用正規表示式 \{...\} 比對,排序是為了方便後面兩個語系直接比對是否一致。)
function placeholders(text) {
  return [...String(text).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((match) => match[1]).sort();
}

// assertPlaceholderParity:確認「同一個欄位」的繁中與英文用到的佔位符完全一樣。
// 為什麼要檢查?因為前端會用同樣的變數去替換兩種語言;如果中文有 {total}、
// 英文卻漏了或多了,替換時就會出錯或顯示怪字串。這裡就是防止這種人為疏漏。
function assertPlaceholderParity(errors, value, pathName) {
  const zh = placeholders(value?.["zh-Hant"] || "");
  const en = placeholders(value?.en || "");
  // 把兩邊的變數清單接成字串比對;不一致就回報,並把雙方各自的變數列出來方便修正。
  if (zh.join(",") !== en.join(",")) {
    fail(errors, pathName, `Placeholder mismatch. zh-Hant uses {${zh.join("}, {")}}; en uses {${en.join("}, {")}}.`);
  }
}

// validate:核心驗證函式。把四份資料(設定、介面、題目、結果)全部檢查一遍,
// 蒐集到的所有錯誤放進 errors 陣列回傳。回傳空陣列代表「全部通過」。
function validate(config, uiData, questionData, resultData) {
  const errors = [];

  // ---- 第一段:檢查 config.yaml 的基本設定值是否符合預期 ----
  // schemaVersion 必須是 1(避免不小心吃到舊版/不相容的資料格式)。
  if (config.schemaVersion !== 1) {
    fail(errors, "data/config.yaml schemaVersion", "Expected schemaVersion 1.");
  }
  // 預設語系必須是繁體中文。
  if (config.defaultLocale !== "zh-Hant") {
    fail(errors, "data/config.yaml defaultLocale", "Expected zh-Hant.");
  }
  // 支援語系清單必須剛好等於我們上面定義的 locales(順序也要一樣)。
  // (用 JSON.stringify 把陣列轉成字串來比對內容是否完全相同。)
  if (JSON.stringify(config.locales) !== JSON.stringify(locales)) {
    fail(errors, "data/config.yaml locales", "Expected [zh-Hant, en].");
  }
  // ---- 第二段:檢查「維度(dimensions)」 ----
  // 本測驗用 4 個維度來分類人格(類似 MBTI 的四個軸)。先確認剛好有 4 個。
  // 若 dimensions 根本不是陣列,就用空陣列代替,避免後面跑迴圈時報錯。
  const dimensions = Array.isArray(config.dimensions) ? config.dimensions : [];
  if (!Array.isArray(config.dimensions) || dimensions.length !== 4) {
    fail(errors, "data/config.yaml dimensions", `Expected exactly 4 dimensions, found ${Array.isArray(config.dimensions) ? dimensions.length : typeof config.dimensions}.`);
  }

  // dimensionById:用維度 id 快速找到維度物件(後面驗證題目時會用到)。
  // traitToDimension:每個維度有左右兩端「特質(trait)」,這裡記錄「特質 -> 屬於哪個維度」,
  // 順便用來偵測有沒有重複的特質名稱。
  const dimensionById = new Map();
  const traitToDimension = new Map();
  // 逐一檢查每個維度。
  dimensions.forEach((dimension, index) => {
    // 維度 id 不可重複。
    if (dimensionById.has(dimension.id)) {
      fail(errors, `data/config.yaml dimensions[${index}].id`, `Duplicate dimension id "${dimension.id}".`);
    }
    dimensionById.set(dimension.id, dimension);
    // 檢查這個維度的左、右兩端特質名稱有沒有跟別的維度撞名(全測驗的特質都要唯一)。
    [dimension.left, dimension.right].forEach((trait) => {
      if (traitToDimension.has(trait)) {
        fail(errors, `data/config.yaml dimensions[${index}]`, `Duplicate trait "${trait}".`);
      }
      traitToDimension.set(trait, dimension.id);
    });
    // 維度的顯示名稱、以及左右兩端特質的文字,都必須是合格的多語系內容。
    assertLocalized(errors, dimension.label, `data/config.yaml dimensions[${index}].label`);
    assertLocalized(errors, dimension.traits?.[dimension.left], `data/config.yaml dimensions[${index}].traits.${dimension.left}`);
    assertLocalized(errors, dimension.traits?.[dimension.right], `data/config.yaml dimensions[${index}].traits.${dimension.right}`);
  });

  // ---- 第三段:檢查介面文字(ui.yaml) ----
  // meta 是給網頁用的標題與描述(會顯示在分頁標籤、分享預覽等),兩者都要多語系。
  assertLocalized(errors, uiData.meta?.title, "data/ui.yaml meta.title");
  assertLocalized(errors, uiData.meta?.description, "data/ui.yaml meta.description");
  // 把前面定義的「必填 UI 欄位清單」逐一檢查是否都存在且多語系齊全。
  requiredUiKeys.forEach((key) => {
    assertLocalized(errors, uiData.ui?.[key], `data/ui.yaml ui.${key}`);
  });
  // 這兩個欄位含有 {變數} 佔位符,額外檢查繁中/英文用到的變數是否一致。
  ["progressLabel", "copyTemplate"].forEach((key) => assertPlaceholderParity(errors, uiData.ui?.[key], `data/ui.yaml ui.${key}`));

  // ---- 第四段:檢查題目(questions.yaml) ----
  // 同樣先確認題目是陣列、而且剛好 12 題。
  const questions = Array.isArray(questionData.questions) ? questionData.questions : [];
  if (!Array.isArray(questionData.questions) || questions.length !== 12) {
    fail(errors, "data/questions.yaml questions", `Expected exactly 12 questions, found ${Array.isArray(questionData.questions) ? questions.length : typeof questionData.questions}.`);
  }

  // 12 題的維度順序是固定設計的:每個維度各出 3 題,順序為 schedule、social、crisis、stimulation。
  // 這個清單就是「第 index 題的維度應該是什麼」的標準答案,用來逐題比對。
  const expectedQuestionDimensions = ["schedule", "schedule", "schedule", "social", "social", "social", "crisis", "crisis", "crisis", "stimulation", "stimulation", "stimulation"];
  const questionIds = new Set();
  // 逐一檢查每一道題目。
  questions.forEach((question, index) => {
    // 題目 id 不可重複。
    if (questionIds.has(question.id)) {
      fail(errors, `data/questions.yaml questions[${index}].id`, `Duplicate question id "${question.id}".`);
    }
    questionIds.add(question.id);
    // 這題的維度必須符合上面定義的標準順序。
    if (question.dimension !== expectedQuestionDimensions[index]) {
      fail(errors, `data/questions.yaml questions[${index}].dimension`, `Expected "${expectedQuestionDimensions[index]}", found "${question.dimension}".`);
    }
    // 題目文字要多語系齊全。
    assertLocalized(errors, question.text, `data/questions.yaml questions[${index}].text`);
    // 每題一定要剛好 4 個選項;若不對就記錄錯誤並 return,跳過後面的選項細節檢查。
    if (!Array.isArray(question.options) || question.options.length !== 4) {
      fail(errors, `data/questions.yaml questions[${index}].options`, "Expected exactly 4 options.");
      return;
    }
    const optionIds = new Set();
    // 找出這題所屬的維度物件,好知道它的左、右兩端特質是什麼。
    const dimension = dimensionById.get(question.dimension);
    // 四個選項的「特質與分數權重」是固定設計的:
    //   選項 0 → 左端特質 +2(最偏左)
    //   選項 1 → 左端特質 +1(稍偏左)
    //   選項 2 → 右端特質 +1(稍偏右)
    //   選項 3 → 右端特質 +2(最偏右)
    // 這個 expected 就是用來逐一比對每個選項是否照規格填的標準答案。
    const expected = [
      [dimension?.left, 2],
      [dimension?.left, 1],
      [dimension?.right, 1],
      [dimension?.right, 2]
    ];
    // 逐一檢查這題的 4 個選項。
    question.options.forEach((option, optionIndex) => {
      // 選項 id 在同一題內不可重複。
      if (optionIds.has(option.id)) {
        fail(errors, `data/questions.yaml questions[${index}].options[${optionIndex}].id`, `Duplicate option id "${option.id}".`);
      }
      optionIds.add(option.id);
      // 選項文字要多語系齊全。
      assertLocalized(errors, option.text, `data/questions.yaml questions[${index}].options[${optionIndex}].text`);
      // 取出這個位置「應該對應的特質與權重」,確認 YAML 裡填的 trait/weight 與規格相符。
      const [expectedTrait, expectedWeight] = expected[optionIndex] || [];
      if (option.trait !== expectedTrait || option.weight !== expectedWeight) {
        fail(errors, `data/questions.yaml questions[${index}].options[${optionIndex}]`, `Expected ${expectedTrait} +${expectedWeight}.`);
      }
    });
  });

  // ---- 第五段:檢查結果(results.yaml) ----
  // resultCodes:已出現過的結果代碼,用來抓重複。
  // expectedCodes:由 4 個維度的左右特質「排列組合」算出來的全部 16 種代碼(見下方 allCodes)。
  const resultCodes = new Set();
  const expectedCodes = allCodes(dimensions);
  // 4 個維度、每個維度兩種可能 → 2×2×2×2 = 16 種人格結果,所以結果一定要剛好 16 筆。
  const results = Array.isArray(resultData.results) ? resultData.results : [];
  if (!Array.isArray(resultData.results) || results.length !== 16) {
    fail(errors, "data/results.yaml results", `Expected exactly 16 results, found ${Array.isArray(resultData.results) ? results.length : typeof resultData.results}.`);
  }
  // 逐一檢查每一筆結果。
  results.forEach((result, index) => {
    // 結果代碼不可重複。
    if (resultCodes.has(result.code)) {
      fail(errors, `data/results.yaml results[${index}].code`, `Duplicate result code "${result.code}".`);
    }
    resultCodes.add(result.code);
    // 這個代碼必須是 16 種合法組合之一,不能是亂填或拼錯的代碼。
    if (!expectedCodes.includes(result.code)) {
      fail(errors, `data/results.yaml results[${index}].code`, `Unknown result code "${result.code}".`);
    }
    // 把每個必填欄位都檢查多語系是否齊全;其中 symptoms 與 commonExcuses 是「陣列」型欄位。
    resultFields.forEach((field) => {
      assertLocalized(errors, result[field], `data/results.yaml results[${index}].${field}`, {
        array: ["symptoms", "commonExcuses"].includes(field)
      });
    });
  });
  // 反過來確認:16 種應有的代碼是不是「每一個都有對應的結果」,有沒有漏掉哪一種組合。
  expectedCodes.forEach((code) => {
    if (!resultCodes.has(code)) {
      fail(errors, "data/results.yaml results", `Missing result for "${code}".`);
    }
  });

  // 把蒐集到的所有錯誤回傳給呼叫端(空陣列就代表全數通過)。
  return errors;
}

// allCodes:把 4 個維度的「左/右特質」做笛卡兒積(全部排列組合),產生 16 種結果代碼。
// 作法:從一個空字串開始,每經過一個維度,就把目前所有半成品代碼各自再接上該維度的
// 左特質與右特質(用 "-" 連接)。例如 4 個維度跑完會得到像 "a-c-e-g" 這樣的 16 種代碼。
// (第一個維度時 code 是空字串,所以直接用 trait 當開頭,不加前面的 "-"。)
function allCodes(dimensions) {
  return dimensions.reduce((codes, dimension) => {
    const traits = [dimension.left, dimension.right];
    return codes.flatMap((code) => traits.map((trait) => (code ? `${code}-${trait}` : trait)));
  }, [""]);
}

// ---- 主流程開始:讀取四份 YAML 來源資料 ----
const config = readYaml("data/config.yaml");
const uiData = readYaml("data/ui.yaml");
const questionData = readYaml("data/questions.yaml");
const resultData = readYaml("data/results.yaml");
// 把四份資料丟進驗證函式,拿回所有錯誤(空陣列代表沒問題)。
const errors = validate(config, uiData, questionData, resultData);

// 只要有任何錯誤,就把全部錯誤印到 stderr,並以離開碼 1 結束(讓建置/CI 流程判定失敗)。
if (errors.length > 0) {
  console.error(`Data validation failed with ${errors.length} error(s):`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

// ---- 驗證通過後:把四份資料合併成一個前端要用的大物件 ----
// 這裡把分散在不同 YAML 的內容整理成單一結構,前端只要 import 這一份就能拿到全部資料。
const data = {
  schemaVersion: config.schemaVersion,
  defaultLocale: config.defaultLocale,
  locales: config.locales,
  meta: uiData.meta,
  ui: uiData.ui,
  dimensions: config.dimensions,
  questions: questionData.questions,
  results: resultData.results
};

// 若不是「只驗證」模式,就把資料寫出成兩個產生檔:
//   - data.generated.js:輸出成 ES module(export const quizData = {...}),前端可直接 import。
//   - data.generated.json:同一份資料的純 JSON 版本,方便其他工具讀取。
// (JSON.stringify 的第三個參數 2 代表縮排 2 個空白,讓檔案比較好閱讀;結尾補一個換行符。)
if (!validateOnly) {
  const js = `export const quizData = ${JSON.stringify(data, null, 2)};\n`;
  fs.writeFileSync(path.join(root, "src/data.generated.js"), js);
  fs.writeFileSync(path.join(root, "src/data.generated.json"), `${JSON.stringify(data, null, 2)}\n`);
}

// 走到這裡代表驗證成功,印出提示訊息。
console.log("Data validation passed.");
// 有實際產生檔案時,再多印一行告知產出了哪些檔。
if (!validateOnly) {
  console.log("Generated src/data.generated.js and src/data.generated.json.");
}
