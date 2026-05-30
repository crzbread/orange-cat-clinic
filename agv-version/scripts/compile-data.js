const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const DATA_DIR = path.join(__dirname, '..', 'data');
const OUT_DIR = path.join(__dirname, '..', 'public', 'js');
const QUESTIONS_PATH = path.join(DATA_DIR, 'questions.yaml');
const RESULTS_PATH = path.join(DATA_DIR, 'results.yaml');
const UI_PATH = path.join(DATA_DIR, 'ui.yaml');
const OUT_PATH = path.join(OUT_DIR, 'data.js');

function run() {
  try {
    console.log('Compiling and normalizing YAML files into public/js/data.js...');

    if (!fs.existsSync(OUT_DIR)) {
      fs.mkdirSync(OUT_DIR, { recursive: true });
    }

    const ui = yaml.load(fs.readFileSync(UI_PATH, 'utf8'));
    const questionsRaw = yaml.load(fs.readFileSync(QUESTIONS_PATH, 'utf8'));
    const resultsRaw = yaml.load(fs.readFileSync(RESULTS_PATH, 'utf8'));

    // Normalize UI: pivot zh/en top levels to key-first if they are language-first
    const compiledUi = {};
    if (ui.zh && ui.en) {
      const allKeys = Object.keys(ui.zh);
      allKeys.forEach((key) => {
        compiledUi[key] = {
          zh: ui.zh[key],
          en: ui.en[key] || ui.zh[key]
        };
      });
    } else {
      // It is already key-first
      Object.assign(compiledUi, ui);
    }

    // Normalize Questions: ensure options is always an array of 4 items with { id, text, scores }
    const questionsList = Array.isArray(questionsRaw) ? questionsRaw : questionsRaw.questions;
    const compiledQuestions = questionsList.map((q) => {
      const rawOptions = q.options;
      const optionKeys = ['a', 'b', 'c', 'd'];
      
      const optionsArray = optionKeys.map((key) => {
        let opt = null;
        if (Array.isArray(rawOptions)) {
          opt = rawOptions.find(o => o.id === key);
        } else {
          opt = rawOptions[key];
        }

        return {
          id: key,
          text: opt.text,
          scores: opt.scores
        };
      });

      return {
        id: q.id,
        text: q.text,
        options: optionsArray
      };
    });

    // Normalize Results
    const compiledResults = Array.isArray(resultsRaw) ? resultsRaw : resultsRaw.results;

    const compiled = {
      ui: compiledUi,
      questions: compiledQuestions,
      results: compiledResults
    };

    const outputContent = `// AUTO-GENERATED FILE. DO NOT EDIT DIRECTLY.
// Edit YAML files under data/ and run 'npm run build' to regenerate.

var CLINIC_DATA = ${JSON.stringify(compiled, null, 2)};
window.CLINIC_DATA = CLINIC_DATA;
`;



    fs.writeFileSync(OUT_PATH, outputContent, 'utf8');
    console.log(`\x1b[32m[COMPILE SUCCESS] Compiled and normalized data written to: ${OUT_PATH}\x1b[0m`);
    process.exit(0);
  } catch (err) {
    console.error(`\x1b[31m[COMPILE ERROR] ${err.message}\x1b[0m`);
    process.exit(1);
  }
}

run();
