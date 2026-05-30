// ============================================================
// 這個檔案在做什麼?
// 這是 CODEX 版的「情境測試腳本」。
// 它會準備幾組「使用者答題情境」(例如全部選 a、全部選 d、混合選法),
// 用真正的計分邏輯(scoring.js)算出測驗結果代碼(code),
// 再跟我們「預期的答案(expected)」比對。
// 只要有一組對不上,就印出錯誤並讓程式以失敗狀態結束(exit 1),
// 這樣 CI / 自動化流程就能立刻知道計分邏輯壞掉了。
// 全部都通過的話,最後印出 "Scenario tests passed."。
// ============================================================

// quizData:整份測驗的題目與選項資料(由產生器自動產生的檔案)
import { quizData } from "../src/data.generated.js";
// 從計分模組匯入兩個工具函式:
// - answerPathFromOptionIds:把「選項代號清單(例如 ['a','d',...])」轉成計分要用的答案資料
// - scoreAnswers:根據答案資料算出最終結果(包含結果代碼 code 與結果內容 result)
import { answerPathFromOptionIds, scoreAnswers } from "../src/scoring.js";

// scenarios:我們要測試的所有情境清單(陣列)。
// 每個情境物件包含三個欄位:
// - name:這個情境的名稱(只是給人看的說明)
// - options:12 題的作答,陣列裡每個元素是該題選的選項代號(a/b/c/d)
//            Array(12).fill("a") 代表「建立 12 個元素、全部填 'a'」,也就是 12 題都選 a
// - expected:我們事先算好、預期應該得到的結果代碼,用來跟實際算出來的結果比對
const scenarios = [
  {
    // 情境一:每題都選最偏「左」的答案,預期會得到 TK-RD-DM-RC
    name: "all strong-left answers",
    options: Array(12).fill("a"),
    expected: "TK-RD-DM-RC"
  },
  {
    // 情境二:每題都選最偏「右」的答案,預期會得到 FF-SB-AL-NV
    name: "all strong-right answers",
    options: Array(12).fill("d"),
    expected: "FF-SB-AL-NV"
  },
  {
    // 情境三:混合作答(每題選法不一樣),用來驗證比較貼近真實使用者的情況,預期得到 TK-SB-DM-NV
    name: "mixed practical broadcaster",
    options: ["a", "b", "a", "d", "c", "d", "a", "b", "a", "d", "c", "d"],
    expected: "TK-SB-DM-NV"
  }
];

// 逐一跑過上面每一個情境,實際計算並驗證結果是否符合預期
for (const scenario of scenarios) {
  // 先把這個情境的選項代號清單,轉成計分要用的答案資料
  const answers = answerPathFromOptionIds(quizData, scenario.options);
  // 再用答案資料算出最終結果(scored 裡會有結果代碼 code 與結果內容 result)
  const scored = scoreAnswers(quizData, answers);
  // 比對「實際算出的代碼」與「預期代碼」是否一致;不一致代表計分邏輯出問題
  if (scored.code !== scenario.expected) {
    // 印出哪個情境失敗、預期是什麼、實際拿到什麼,方便除錯
    console.error(`${scenario.name}: expected ${scenario.expected}, got ${scored.code}`);
    // 以「失敗」狀態結束整個程式(exit code 1),讓自動化流程知道測試沒過
    process.exit(1);
  }
  // 這個情境通過,印出情境名稱、結果代碼、以及結果的英文名稱,方便確認
  console.log(`${scenario.name}: ${scored.code} -> ${scored.result.name.en}`);
}

// 跑到這裡代表上面所有情境都沒被 process.exit(1) 中斷,也就是全部通過了
console.log("Scenario tests passed.");
