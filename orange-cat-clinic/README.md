# Orange Cat Personality Clinic / 橘貓人格診斷所：人生故障 16 型

> zh 摘要：這是一個假的人格測驗網站。一隻慵懶、毒舌、看透人類的橘貓醫師（院長）為你診斷現代人的「故障模式」，並依 4 個維度判定出 16 種人格代碼之一。純靜態網站（HTML + CSS + 原生 JS），中英雙語，所有文案來自 `data/` 下的 YAML，經 `tools/build.js` 編譯成 `assets/data.js`。

A fake clinical personality test. A calm, lazy, judgmental **Orange Cat Examiner** (the "Clinic Director / 院長 / 橘貓醫師") runs a clinic and diagnoses modern human failure modes. It looks like a serious clinical instrument; the content is dry, deadpan, fake-clinical, absurd, and painfully relatable. You answer 12 questions, the clinic scores you on 4 binary axes, and you get one of **16 personality codes** with a write-up in the cat's voice.

The Examiner is the diagnostician, never a mascot and never given a personal name. Its voice is short, dry, slightly judgmental, and sounds like it already figured humans out. It does not motivate, comfort, or do therapy-speak. Funny, never cruel.

## Tech constraints (hard rules)

- Static site: plain **HTML + CSS + vanilla JS** only.
- **No** React, no backend, no database, no external APIs, no web fonts, no CDN.
- **Bilingual**: Traditional Chinese (`zh`, the default) and English (`en`). Every question, option, result field, button, and UI string exists in both languages.
- Content bans: no real mental-illness / medical diagnosis claims; no politics, religion, ethnicity, gender, or sensitive-identity content. Humor must be relatable to general adults and college students — no insider student / programmer / office-worker references.

## Project structure

All paths are relative to the project root (`orange-cat-clinic/`).

| Path | Role |
| --- | --- |
| `index.html` | The single page. Loads CSS, `assets/data.js`, then `assets/app.js`. Open it directly to run the site. |
| `assets/app.js` | Vanilla JS app: language toggle, intro/disclaimer, question flow, **scoring**, result rendering, copy/share, restart. Reads everything from `window.CLINIC_DATA`. |
| `assets/styles.css` | All styling (calm, clinical look). |
| `assets/data.js` | **GENERATED — do not hand-edit.** Produced by the build from the YAML files. Defines `CLINIC_DATA = { config, ui, questions, results }` and exposes it on `window` and `module.exports`. Committed so the site runs without a build step. |
| `data/config.yaml` | Source of truth: axes, poles, pole display names, tie defaults, project meta. |
| `data/ui.yaml` | Source of truth: every UI string, each `{ zh, en }`. |
| `data/questions.yaml` | Source of truth: exactly 12 questions, 3 per axis, 4 options each. |
| `data/results.yaml` | Source of truth: the 16 result write-ups, keyed by code. |
| `tools/build.js` | Loads the 4 YAML files, validates everything, writes `assets/data.js`, prints a summary. |
| `tools/simulate.js` | Runs the scoring algorithm over inputs to sanity-check codes / reachability. |
| `package.json` | npm scripts (`build`, `validate`, `simulate`) and the `js-yaml` dependency. |
| `README.md` | This file. |

The **source of truth is the YAML in `data/`**. `assets/data.js` is a build artifact. If the two disagree, the YAML wins — regenerate.

## The framework (so results are explainable)

There are **4 binary axes**. Each axis has **2 poles**, and each pole is a single UPPERCASE letter (8 distinct letters total). Your code is one letter per axis, in this fixed order:

```
CODE = [engine][battery][navigation][containment]
```

| Axis (id) | Pole A | Pole B | Tie default |
| --- | --- | --- | --- |
| **engine** 引擎 — how you start things | **B** = Blaze 起火型 (only moves under deadline / pressure / crisis; last-minute sprinter) | **T** = Tomorrow 待機型 (perpetually about-to-start; runs on good intentions; chronic postponer) | **T** |
| **battery** 電量 — social energy | **M** = Magnet 放電型 (over-gives, can't say no, over-commits then crashes / ghosts) | **C** = Cave 省電型 (pre-emptively declines, hibernates, guards energy) | **C** |
| **navigation** 導航 — decisions | **A** = Analyst 演算型 (over-researches, 47 tabs, analysis paralysis) | **R** = Roll 隨緣型 (decides on vibes / coin-flip, "we'll figure it out") | **A** |
| **containment** 收納 — inner order | **K** = Keeper 控場型 (needs control / labels / plans; panics when plans change; rigid) | **S** = Spill 漂流型 (lives in entropy; "I have a system" is a lie; drifts into the wall) | **S** |

### The 16 codes (exact set — no more, no less)

```
BMAK BMAS BMRK BMRS BCAK BCAS BCRK BCRS
TMAK TMAS TMRK TMRS TCAK TCAS TCRK TCRS
```

### Scoring algorithm + tie-break (must be identical in `build.js` assumptions, `tools/simulate.js`, and `assets/app.js`)

1. There are **12 questions, exactly 3 per axis**. Each question has **4 options**.
2. Each option awards points to **exactly one pole of that question's axis**, with weight **1 or 2**. Among a question's 4 options, **both poles of the axis appear at least once**.
3. Tally: `poleTotals = {}`; for each chosen option, `poleTotals[poleLetter] += weight`.
4. For each axis **in order** `engine, battery, navigation, containment`:
   - `a = poleTotals[poleA] || 0`, `b = poleTotals[poleB] || 0`
   - `letter = (a > b) ? poleA : (b > a) ? poleB : axisTieDefault`
   - append `letter`.
5. `code = the 4 letters joined`. `Result = results[code]`.

The tie defaults (T, C, A, S) guarantee every axis resolves and every set of answers maps to exactly one of the 16 codes.

## How to edit the content

Every human-facing text field is an object `{ zh: "...", en: "..." }`. Lists are arrays of `{ zh, en }` objects. **Both languages are always required and must be non-empty.** After any edit, re-run the build (see below).

### `data/config.yaml` — axes & meta

Defines the axes, poles, pole display names, tie defaults, and the site title/subtitle. Shape:

```yaml
meta:
  title: { zh: "橘貓人格診斷所", en: "Orange Cat Personality Clinic" }
  subtitle: { zh: "人生故障 16 型", en: "16 Ways Your Life Is Malfunctioning" }
axes:
  - id: engine
    name: { zh: "引擎", en: "Engine" }
    poles: [B, T]
    poleNames:
      B: { zh: "起火型", en: "Blaze" }
      T: { zh: "待機型", en: "Tomorrow" }
    default: T
  - id: battery       # poles [M, C], default C
    # ...
  - id: navigation    # poles [A, R], default A
    # ...
  - id: containment   # poles [K, S], default S
    # ...
```

Order matters: axes must be `engine, battery, navigation, containment` (that order builds the code).

### `data/ui.yaml` — every UI string

A flat map; each value is `{ zh, en }`. **All of these keys are required and validated** (present and non-empty in both languages):

```
app_title, app_subtitle, clinic_tagline, intro_body, disclaimer,
start_button, lang_label, lang_zh, lang_en,
question_progress, back_button, next_button, see_result_button,
result_heading, label_code, label_summary, label_symptoms, label_hidden_strength, label_main_risk,
label_excuses, label_workaround, label_compatibility, label_pairs_with, label_clashes_with, label_examiner,
copy_button, copied_toast, restart_button, share_title, footer_note
```

Special rule: **`question_progress` must contain both placeholders `{n}` and `{total}`** (e.g. `{ zh: "第 {n} / {total} 題", en: "Question {n} of {total}" }`).

### `data/questions.yaml` — the 12 questions

A YAML list of **exactly 12** items. `id` values `q1`..`q12`, unique. **Exactly 3 questions per axis.** Each question has **4 options**, each option scores **exactly one pole** of that question's axis with weight `1` or `2`, and **both poles must appear** across the 4 options.

```yaml
- id: q1
  axis: engine
  text:
    zh: "截止日還有兩週，你會……"
    en: "Two weeks before a deadline, you..."
  options:
    - text: { zh: "現在動？不可能，還早。", en: "Start now? No. Plenty of time." }
      score: { T: 2 }
    - text: { zh: "最後一晚一次爆發完成。", en: "Sprint it all the last night." }
      score: { B: 2 }
    - text: { zh: "先排個小計畫，下週再說。", en: "Draft a tiny plan, deal with it later." }
      score: { T: 1 }
    - text: { zh: "壓力上來才有手感。", en: "I only get traction once panic hits." }
      score: { B: 1 }
# ... q2 .. q12
```

### `data/results.yaml` — the 16 write-ups

A YAML **map keyed by the 16 codes**. Each value:

```yaml
TMAS:
  name: { zh: "……", en: "..." }
  summary: { zh: "……", en: "..." }        # one line
  symptoms:                                  # 3–5 items
    - { zh: "……", en: "..." }
  hidden_strength: { zh: "……", en: "..." }
  main_risk: { zh: "……", en: "..." }
  common_excuses:                            # 2–4 items
    - { zh: "……", en: "..." }
  workaround: { zh: "……", en: "..." }
  compatibility:
    pairs_with: BCRK        # a code among the 16, != this code
    clashes_with: BMAK      # a code among the 16, != this code
    note: { zh: "……", en: "..." }
  examiner_comment: { zh: "……", en: "..." }  # short, the cat's voice
```

All 16 codes from the set above must be present as keys, and `pairs_with` / `clashes_with` must reference valid codes other than the entry's own code.

## How to regenerate

The site ships with `assets/data.js` already committed, so it runs without building. But **after editing any YAML you must rebuild and commit the regenerated `assets/data.js`.**

```bash
npm install      # installs js-yaml (one time)
npm run build    # validates YAML and writes assets/data.js
npm run validate # validation only (no write) — collects and prints all errors
npm run simulate # runs the scoring algorithm to sanity-check codes
```

Typical loop: edit `data/*.yaml` → `npm run build` → open `index.html` to eyeball it → commit both the YAML and the regenerated `assets/data.js`.

## Validation rules `build.js` enforces

The build loads all 4 YAML files and **collects every error** (it does not stop at the first), prints them, and `process.exit(1)` if any exist. Each error is prefixed to point at the source, e.g. `[questions] q5: option 3 scores a pole not on this axis`. What it checks, in spirit:

- **config**: the 4 axes present in order with correct ids, poles, pole display names (`{zh,en}`), and tie defaults; meta title/subtitle present in both languages.
- **ui**: every required key (the list above) present and non-empty in both `zh` and `en`; `question_progress` contains both `{n}` and `{total}`.
- **questions**: exactly **12** items; ids `q1`..`q12` unique; **exactly 3 per axis**; each question has **4 options**; every option scores exactly **one** pole that belongs to its axis with weight `1` or `2`; **both poles of the axis appear** among the 4 options; all text present in both languages.
- **results**: exactly the **16 codes** as keys (no missing, no extra); each entry has `name`, one-line `summary`, `symptoms` (3–5), `hidden_strength`, `main_risk`, `common_excuses` (2–4), `workaround`, `compatibility` (`pairs_with` / `clashes_with` are valid codes and `!=` the entry's own code, plus a `note`), and `examiner_comment`; all human-facing fields non-empty in both languages.

On success it prints a summary: question count, per-axis question counts, results count, and the byte size of the written `assets/data.js`.

## Count constraints (quick reference)

- Questions: **exactly 12**, **3 per axis**, **4 options each**, both poles represented per question.
- Results: **exactly 16** (the listed codes, no more, no less).

## Running the site

- **Easiest:** just open `index.html` in a browser. It works on `file://` because the data is loaded as a regular `<script>` (`assets/data.js`), not via `fetch`.
- **Or** serve the folder with any static server (e.g. `python3 -m http.server`) and open the printed URL.

The page defaults to Traditional Chinese (`zh`); the language toggle switches to English (`en`).

## What still needs human editing

The structure, scoring, and validation are mechanical and can be trusted. The **copywriting and humor are not** — they need a human pass:

- The Examiner's voice across all 16 `examiner_comment`s and result write-ups: keep it short, dry, deadpan, slightly judgmental, funny but never cruel. No therapy-speak, no motivation, no self-help.
- Make symptoms / excuses / workarounds **relatable to general adults**, not niche audiences; avoid insider student / programmer / office references.
- Keep zh and en **equivalent in tone**, not literal word-for-word translations — each language should land the joke on its own.
- Re-check every entry against the content bans (no medical/clinical-illness claims, no politics/religion/ethnicity/gender/identity).
