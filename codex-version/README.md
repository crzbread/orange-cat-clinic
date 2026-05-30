# 橘貓人格診斷所：人生故障 16 型

Orange Cat Personality Clinic is a small static personality-test website. It looks like a serious clinic intake flow, but the Orange Cat Examiner diagnoses ordinary modern human failure modes with dry, fake-clinical judgment.

Default language is Traditional Chinese. English is available from the language toggle.

## Run Locally

```bash
npm install
npm run generate
npm run dev
```

Open `http://localhost:4173`.

The site has no backend, database, external API, or framework. It is plain HTML, CSS, and JavaScript.

## Edit Content

Editable source data lives in YAML:

```text
data/config.yaml     Dimensions, traits, locales
data/ui.yaml         UI strings, metadata, copy template
data/questions.yaml  12 questions and 4 options per question
data/results.yaml    16 personality results
```

After editing YAML, regenerate the browser data:

```bash
npm run generate
```

This validates the YAML and writes:

```text
src/data.generated.js
src/data.generated.json
```

Browsers do not parse the YAML directly. The frontend imports `src/data.generated.js`.

## Validation

Run all checks:

```bash
npm test
```

Validation enforces:

- default locale is `zh-Hant`
- supported locales are `zh-Hant` and `en`
- all localized fields exist in both languages
- placeholder variables match across languages
- exactly 12 questions
- exactly 4 options per question
- question dimensions are grouped as 3 questions per dimension
- options follow the scoring pattern `left +2`, `left +1`, `right +1`, `right +2`
- exactly 16 results
- every possible scoring code has one result

Scenario tests confirm three answer paths produce different logical results:

- all strong-left answers -> `TK-RD-DM-RC`
- all strong-right answers -> `FF-SB-AL-NV`
- mixed practical broadcaster -> `TK-SB-DM-NV`

## Scoring Framework

The test uses four binary dimensions. Each dimension has three questions.

| Dimension | Left Trait | Right Trait |
| --- | --- | --- |
| Schedule Failure Mode | `TK` Ticket Keeper | `FF` Floor Finder |
| Social Output Mode | `RD` Receipt Drawer | `SB` Snack Broadcast |
| Crisis Posture | `DM` Damage Manager | `AL` Alarm Lantern |
| Stimulation Diet | `RC` Routine Capsule | `NV` Novelty Vendor |

Each question has four options:

| Option Position | Score |
| --- | --- |
| A | left trait +2 |
| B | left trait +1 |
| C | right trait +1 |
| D | right trait +2 |

The final type code combines the winning trait from each dimension:

```text
Schedule-Social-Crisis-Stimulation
Example: TK-SB-DM-NV
```

If a dimension ties, the strongest selected answer wins. If still tied, the later question in that dimension wins. This keeps results deterministic.

## Result Format

Each result in `data/results.yaml` includes:

- `code`
- localized `name`
- localized `summary`
- localized `symptoms`
- localized `hiddenStrength`
- localized `mainRisk`
- localized `commonExcuses`
- localized `workaround`
- localized `compatibility`
- localized `examinerComment`

## Project Structure

```text
index.html
README.md
package.json
data/
  config.yaml
  questions.yaml
  results.yaml
  ui.yaml
scripts/
  generate-data.mjs
  test-scenarios.mjs
src/
  app.js
  scoring.js
  styles.css
  data.generated.js
  data.generated.json
```

## Workflow Agent Contributions

- Personality framework/scoring agent: designed the four binary dimensions and deterministic 16-type derivation.
- Orange cat voice agent: defined the clinic setting, dry fake-clinical tone, and examiner microcopy rules.
- YAML maintainability agent: proposed YAML authoring, generated browser data, and validation strategy.
- Question-writing agent: drafted the bilingual 12-question content direction and relatable absurd scenarios.
- Result-writing agent: drafted the result humor style and fields; final implementation adapted it to the scoring-derived codes.
- Localization agent: recommended stable IDs, locale fallback behavior, language toggle behavior, and placeholder validation.
- Local frontend/UI implementation: built the static app, clinic visual style, responsive layout, scoring integration, copy/restart flow, and validation scripts.
- Review agents: used after implementation for humor/logic/readability, code/data validation, and UI/responsive/accessibility review.

## Human Editing Notes

The site is functionally complete, but humor is subjective. The best human-editing areas are:

- tightening individual result jokes in `data/results.yaml`
- making Traditional Chinese and English equally sharp rather than literal mirrors
- adjusting compatibility lines so they feel more internally connected
- replacing any joke that feels too niche for the intended audience

Keep edits inside YAML where possible, then run `npm test`.
