# 🐱 橘貓人格診斷所：人生故障 16 型
## Orange Cat Personality Clinic: 16 Broken Personality Types

Welcome to the **Orange Cat Personality Clinic**! This is a mock personality diagnostic web application designed in Traditional Chinese (default) and English. The application is run by the **Orange Cat Examiner (橘貓院長)**—a lazy, calm, highly judgmental, and painfully observant feline clinician who diagnoses modern human failure modes in a clinical-looking but absurdly relatable way.

This project is built using a highly maintainable, modern data-driven structure with **Vanilla HTML, CSS, and JavaScript** (no heavy frameworks or backend databases).

---

## 🚀 Quick Start Guide

### 1. Installation
To set up dependencies (such as `js-yaml` for validation and data compilation), run the following in your terminal:
```bash
npm install
```

### 2. Run the Development Server
Launch the local HTTP server to view the website in your browser:
```bash
npm run dev
```
By default, the website will be available at: **[http://localhost:8080](http://localhost:8080)**

### 3. Data Validation & Build Process
If you modify any questions, personality results, or UI text under the `data/` folder, validate the syntax and compile them into client-readable JavaScript:
```bash
npm run build
```
This single command runs the following sequence under the hood:
* `npm run validate`: Runs `scripts/validate.js` to perform schema checks.
* `npm run compile`: Runs `scripts/compile-data.js` to package all data into `public/js/data.js`.

---

## 🗂 Project File Structure

```text
├── package.json               # Node task runner and local server dev commands
├── README.md                  # Developer manual & customization guide
├── data/                      # Source bilingual YAML data files
│   ├── questions.yaml         # Exactly 12 questions and their scoring matrix
│   ├── results.yaml           # Exactly 16 rich diagnostic outcomes
│   └── ui.yaml                # Key-first bilingual static UI strings
├── scripts/                   # Tooling and verification scripts
│   ├── validate.js            # YAML schema, field, and type-coverage validator
│   ├── compile-data.js        # Compiles & normalizes YAML data into public/js/data.js
│   └── test-paths.js          # Simulates user paths to verify logical scoring
└── public/                    # Client static website directory
    ├── index.html             # Main single-page web layout
    ├── css/
    │   └── style.css          # Premium glassmorphic obsidian stylesheet
    └── js/
        ├── app.js             # State machine, language toggler, scoring runner
        └── data.js            # AUTO-GENERATED compiled data (do not edit directly)
```

---

## 🧠 The 4-Axis Diagnostic Matrix & Scoring System

Unlike traditional personality assessments, this clinic assumes **everyone is already broken**—the scoring engine simply determines *how* you fail.

### The 4 Binary Failure Dimensions
1. **H (Hasty / Anxious Accelerator)** vs **L (Laggy / Panic Procrastinator)**
   * *Hasty:* Over-prepares, acts impulsively to relieve stress, runs at 2x speed into walls.
   * *Laggy:* High latency, freezes under pressure, does nothing until the absolute final seconds.
2. **P (Pleaser / Social Chameleon)** vs **A (Aloof / Hermit Crab)**
   * *Pleaser:* Drains emotional batteries to make strangers smile, apologizes to doors.
   * *Aloof:* Retreats into their shell, avoids eye contact, ignores text notifications.
3. **S (Spinner / Overthinker)** vs **D (Dreamer / Delusional Daydreamer)**
   * *Spinner:* Endless loops, reviews a 3-word email draft for 45 minutes, simulates 50 failure scenarios.
   * *Dreamer:* Mentally checks out of reality, relies on "it'll work out," lives in high-fantasy copes.
4. **E (Externalizer / Universe Blamer)** vs **I (Internalizer / Self-Flagellator)**
   * *Externalizer:* Shifts blame to bad weather, capitalism, or the placement of the kitchen sink.
   * *Internalizer:* Takes full, crushing responsibility for rain on weekends and their cat's bad mood.

### Scoring Logic
* The test contains exactly **12 questions**, each with **4 options (A, B, C, D)**.
* Each option is mapped to a set of score adjustments (e.g. `H: 2, S: 1` or `L: 2, D: 1`).
* Selecting an option increments your running totals for each dimension.
* On completion, the final 4-letter personality code is computed:
  * **Axis 1 (H/L):** If `H >= L`, first letter = `H`, else `L`.
  * **Axis 2 (P/A):** If `P >= A`, second letter = `P`, else `A`.
  * **Axis 3 (S/D):** If `S >= D`, third letter = `S`, else `D`.
  * **Axis 4 (E/I):** If `E >= I`, fourth letter = `E`, else `I`.
* This yields one of **16 unique codes** (e.g., `HPSI`, `LADI`, `HPSE`), matching one of the clinical profiles stored in `data/results.yaml`.

---

## 🛠 YAML Maintenance Guide

Editing the quiz questions, results, or static labels is exceptionally straightforward. You only need to touch the YAML files under `data/`.

### 1. Adding/Editing Questions (`data/questions.yaml`)
Each question must be added as a list item with exactly 4 options. Example:
```yaml
- id: 1
  text:
    zh: "當早上的鬧鐘響起時，你的第一直覺是？"
    en: "When your morning alarm rings, what is your immediate instinct?"
  options:
    a:
      text:
        zh: "立刻彈射起床並關掉它，心跳瞬間飆到120，開始焦慮今天沒做完的待辦清單。"
        en: "Launch out of bed instantly and kill it, heart rate spiking to 120, already stress-looping today's to-do list."
      scores:
        H: 2
        S: 1
    b:
      # Option b details...
```

### 2. Editing Clinical Results (`data/results.yaml`)
Each result must cover one of the 16 binary codes and contain all text-rich parameters:
```yaml
- code: HPSI
  name:
    zh: "安靜沉沒的核潛艇"
    en: "The Silent Panic Chamber"
  summary:
    zh: "外表看似冷靜沉著、工作迅速，內心深處卻是一座隨時要融毀的核電廠。"
    en: "Appears calm and works quickly, but hides a nuclear reactor core constantly on the verge of meltdown."
  symptoms:
    zh:
      - "在0.5秒內已讀並回覆所有工作訊息，但敲擊鍵盤的力度大到快要把按鍵打穿。"
      - "深夜兩點躺在床上心跳如鼓，反覆確認自己今天是不是說錯了哪句話。"
      - "桌面整齊無比，因為整理桌面是你看似冷靜但其實在瘋狂逃避焦慮的唯一手段。"
    en:
      - "Reads and replies to work messages in 0.5s, but types so hard the keys are about to break."
      - "Lying in bed at 2 AM with a pounding heart, obsessing over whether a sentence you said was slightly off."
      - "An impeccably organized desk, because cleaning is your only way to mask raging internal chaos."
  hidden_strength:
    zh: "極致的執行力與超強的工作效率，通常是團隊裡最靠得住（但也最快猝死）的人。"
    en: "Supreme execution and high efficiency. Usually the most reliable (and closest to sudden death) person in the team."
  main_risk:
    zh: "因為長期把所有壓力與焦慮往肚子裡吞，可能會在某天早上無預警地突然徹底神隱。"
    en: "Swallowing all stress internally means you might suddenly vanish one morning without warning."
  excuses:
    zh: "「沒事，我很好，這點工作量我完全可以搞定（握滑鼠的手在微微顫抖）。」"
    en: "'I'm fine, really. I can totally handle this workload (hand actively trembling on mouse).'"
  workaround:
    zh: "每天強迫自己發呆30分鐘並沒收手機。如果出現戒斷症狀，請立刻咀嚼木天蓼。"
    en: "Force yourself to stare blankly for 30 minutes daily without your phone. If withdrawal symptoms occur, chew catnip."
  compatibility:
    zh: "與 LADI (萬年不動終極石碑) 互補但痛苦，對方毫無波瀾的死樣會讓你抓狂；與同類 HPSI 待在一起會引發極高能量的集體焦慮。"
    en: "Complements but suffers with LADI (The Ultimate Stone Monument), whose dead indifference drives you mad."
  cat_comment:
    zh: "院長建議你不要那麼負責任。工作是做不完的，但你的命只有一條——雖然貓有九條，但我也不想分你。"
    en: "The Examiner suggests you stop being so responsible. Work is endless, but you only have one life. I have nine, but I'm not sharing."
```

### 3. Editing UI Labels (`data/ui.yaml`)
UI translation keys are located in `data/ui.yaml`. If you add interactive buttons or headers in `index.html`, add their translation keys here and reference them using `getUIString(key)` in `public/js/app.js` to ensure the interface dynamically pivots during a language toggle!

---

## 🤖 Multi-Agent Workflow Contribution Log

This project was built under **Workflow Mode**, utilizing specialized coding agents to guarantee modularity and a high standard of quality.

1. **Antigravity Coordinator (Main Agent)**
   * Designed the core 4-axis failure diagnostic framework.
   * Established the system architecture, file scaffolding, and tie-breaking algorithms.
   * Wrote the robust `validate.js` and `compile-data.js` Node.js scripts to automate compilation.
   * Coded the automated test simulation script `test-paths.js` to verify path routing.
2. **`copywriter` Subagent**
   * Authored the bilingual translation strings in `data/ui.yaml`.
   * Authored exactly 12 extremely funny, relatable, and dry daily-failure questions in `data/questions.yaml`.
   * Authored the 16 text-rich failure profiles in `data/results.yaml`, ensuring that the Traditional Chinese characters are purely Traditional (Taiwan/HK localization standards) and that the Orange Cat Examiner's voice is perfectly lazy, calm, and slightly judgmental.
3. **`frontend_developer` Subagent**
   * Crafted `public/index.html` with semantic markup, dynamic text fields, and custom SVGs.
   * Designed a premium glassmorphic, responsive, and animated user interface in `public/css/style.css` using modern typography (Outfit and Noto Sans TC) and responsive CSS Grid/Flexbox containers.
   * Developed `public/js/app.js` to manage the SPA state machine, animate the loading screens, execute in-place language toggling, run score accumulations, and implement a robust clipboard copy-report tool.

---

## ✍️ Areas for Human Copywriting Customization

While our copywriter subagent did a brilliant job crafting relatable text, personality diagnoses are highly subjective and gain major value from specific cultural or internal office inside-jokes. Here are the areas best suited for human refinement:

1. **Option Copy (`data/questions.yaml`):**
   * Customize specific choices to reflect common modern cultural trends (e.g., specific food ordering platforms, social media apps, gaming platforms, or slang words like "躺平", "內卷").
2. **Diagnostic Result Summaries & Excuses (`data/results.yaml`):**
   * The "Common Excuses" section is highly suitable for matching the exact phrasing that people in your target audience use when they're procrastinating, overthinking, or shifting blame.
3. **Orange Cat Examiner Comments (`data/results.yaml` -> `cat_comment`):**
   * You can make the Orange Cat Examiner's remarks even more dry, lazy, or cat-like (e.g., adding cat habits like knocking mugs off desks, demanding snacks at 3 AM, or treating cardboard boxes like luxury beds) to further integrate the cat's personality into the clinical diagnoses.
