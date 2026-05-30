// ===================================================================
// 這個檔案在做什麼?
// 這是 CODEX 版測驗的「計分核心」。它負責:
//   1. 把每個維度(dimension)的分數歸零、建立初始計分表。
//   2. 根據使用者的作答(answers),把分數累加到對應的特質(trait)上。
//   3. 比較每個維度兩端(left / right)的分數,決定最後傾向哪一邊。
//   4. 遇到「平手」時,用 breakTie() 這套規則打破僵局。
//   5. 把每個維度的結果字母組成代碼(code),再去找出對應的結果文案。
// 一句話:輸入「題庫資料 + 使用者答案」,輸出「人格代碼與結果」。
// ===================================================================

// createInitialScores:建立一張「全部歸零」的計分表。
// 為什麼:計分前要先有一個乾淨的起點,每個維度的左右兩端分數都先設成 0,
// 之後再依作答慢慢累加上去。
export function createInitialScores(dimensions) {
  // Object.fromEntries:把一組 [鍵, 值] 陣列組裝成物件。
  // 這裡為每個維度產生一個項目:鍵是維度 id,值是 { 左端: 0, 右端: 0 }。
  // 注意 [dimension.left] 這種「中括號鍵名」是用變數的值當作物件的鍵名。
  return Object.fromEntries(
    dimensions.map((dimension) => [
      dimension.id,
      {
        [dimension.left]: 0,
        [dimension.right]: 0
      }
    ])
  );
}

// scoreAnswers:主計分函式。傳入題庫資料(data)與使用者答案(answers),
// 算出最終的人格代碼、結果文案、各維度分數與特質傾向。
export function scoreAnswers(data, answers) {
  // 先檢查「有沒有題目沒作答」:找出所有在 answers 裡查不到答案的題目。
  // 為什麼:計分要求每題都要回答,缺答就無法得到正確結果。
  const missing = data.questions.filter((question) => !answers[question.id]);
  // 只要有缺答,就直接丟出錯誤中止計分,並列出缺了哪幾題的 id 方便除錯。
  if (missing.length > 0) {
    throw new Error(`Cannot score incomplete answers. Missing: ${missing.map((question) => question.id).join(", ")}.`);
  }

  // scores:這次計分的計分表(初始全為 0)。
  // evidence:記錄「每個維度是被哪些作答影響的」,平手時要用來判斷誰勝出。
  const scores = createInitialScores(data.dimensions);
  const evidence = {};

  // 逐題累加分數:走訪每一題,找出使用者選的選項,把分數加到對應特質上。
  data.questions.forEach((question, index) => {
    // optionId:使用者在這一題選的選項 id。
    // option:從這題的選項清單中找出真正對應的選項物件(含特質與權重)。
    const optionId = answers[question.id];
    const option = question.options.find((item) => item.id === optionId);

    // 防呆:如果使用者選的選項在題庫裡根本不存在,代表資料有問題,直接報錯。
    if (!option) {
      throw new Error(`Cannot score unknown option "${optionId}" for question "${question.id}".`);
    }

    // 把這個選項的權重(weight)加到「這題所屬維度」底下「該選項對應特質」的分數上。
    scores[question.dimension][option.trait] += option.weight;
    // 如果這個維度還沒有 evidence 紀錄,就先建立一個空陣列(避免 undefined 出錯)。
    evidence[question.dimension] = evidence[question.dimension] || [];
    // 留下這筆作答的「證據」:第幾題、選到的特質、權重。平手時會拿來比較。
    evidence[question.dimension].push({
      questionIndex: index,
      trait: option.trait,
      weight: option.weight
    });
  });

  // 決定每個維度最後傾向哪一端:逐維度比較左右兩端的分數。
  const traits = data.dimensions.map((dimension) => {
    // 取出這個維度左端與右端各自累積到的分數。
    const leftScore = scores[dimension.id][dimension.left];
    const rightScore = scores[dimension.id][dimension.right];

    // 左端分數較高,結果就是左端特質。
    if (leftScore > rightScore) {
      return dimension.left;
    }

    // 右端分數較高,結果就是右端特質。
    if (rightScore > leftScore) {
      return dimension.right;
    }

    // 兩端分數一樣(平手)時,交給 breakTie() 用證據規則決定勝出的一端。
    return breakTie(dimension, evidence[dimension.id] || []);
  });

  // 把每個維度勝出那一端的「特質代碼」用「-」串成最終代碼。
  // 本專案有 4 個維度、每段是兩碼,所以實際長得像 "TK-RD-DM-RC"。
  const code = traits.join("-");
  // 用這個代碼去結果清單裡找出對應的結果文案。
  const result = data.results.find((item) => item.code === code);

  // 防呆:找不到對應結果代表題庫資料缺漏,直接報錯。
  if (!result) {
    throw new Error(`No result found for code "${code}".`);
  }

  // 回傳完整結果:代碼、結果文案、原始分數表、各維度特質。
  return {
    code,
    result,
    scores,
    traits
  };
}

// breakTie:平手時的「破局」規則。
// 做法:從這個維度的所有作答證據中,挑出「最有代表性」的那一筆,用它的特質當結果。
function breakTie(dimension, evidence) {
  // 先用展開運算子 [...evidence] 複製一份再排序,避免動到原本的陣列。
  // 排序規則:權重大的優先;權重相同時,題號較大(較後面回答)的優先。
  const strongest = [...evidence].sort((a, b) => {
    // 權重不同 → 權重大的排前面(b - a 為由大到小)。
    if (b.weight !== a.weight) {
      return b.weight - a.weight;
    }

    // 權重相同 → 以題號(questionIndex)較大的排前面。
    return b.questionIndex - a.questionIndex;
  })[0];

  // 取排序後的第一筆(最強)的特質;若完全沒有證據,則保底回傳右端特質。
  // 注意 ?. 是「選擇性串連」,strongest 為空時不會出錯而是回傳 undefined。
  return strongest?.trait || dimension.right;
}

// answerPathFromOptionIds:把「依題序排好的選項 id 陣列」轉成 scoreAnswers 要的格式。
// 為什麼:scoreAnswers 需要 { 題目id: 選項id } 這種物件,但有時候我們手上只有
// 一串按順序排好的選項 id(例如分享連結帶的作答),這個函式就負責把兩者對上。
export function answerPathFromOptionIds(data, optionIds) {
  // 依題目順序,把每題的 id 對應到陣列中相同位置(index)的選項 id,組成物件。
  return Object.fromEntries(data.questions.map((question, index) => [question.id, optionIds[index]]));
}
