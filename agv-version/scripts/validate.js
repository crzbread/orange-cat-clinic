const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const DATA_DIR = path.join(__dirname, '..', 'data');
const QUESTIONS_PATH = path.join(DATA_DIR, 'questions.yaml');
const RESULTS_PATH = path.join(DATA_DIR, 'results.yaml');
const UI_PATH = path.join(DATA_DIR, 'ui.yaml');

function logError(msg) {
  console.error(`\x1b[31m[VALIDATION ERROR] ${msg}\x1b[0m`);
}

function logSuccess(msg) {
  console.log(`\x1b[32m[VALIDATION SUCCESS] ${msg}\x1b[0m`);
}

function validateUI(uiData) {
  if (!uiData || typeof uiData !== 'object') {
    throw new Error('UI data must be a valid YAML object.');
  }

  // Handle both key-first and language-first structures
  const hasLangFirst = uiData.zh && uiData.en;
  
  const requiredKeys = [
    'title', 'subtitle', 'start_btn', 'lang_zh', 'lang_en', 
    'question_progress', 'calculating', 'restart_btn', 'copy_btn', 
    'copy_success', 'diagnostician_title', 'cat_remark_label', 
    'strength_label', 'risk_label', 'excuses_label', 'workaround_label', 
    'compatibility_label', 'symptoms_label'
  ];
  
  for (const key of requiredKeys) {
    if (hasLangFirst) {
      if (!uiData.zh[key]) {
        throw new Error(`ui.yaml is missing Traditional Chinese (zh) key: "${key}"`);
      }
      if (!uiData.en[key]) {
        throw new Error(`ui.yaml is missing English (en) key: "${key}"`);
      }
    } else {
      if (!uiData[key]) {
        throw new Error(`ui.yaml is missing key: "${key}"`);
      }
      if (!uiData[key].zh || !uiData[key].en) {
        throw new Error(`ui.yaml key "${key}" must contain both "zh" and "en" translations.`);
      }
    }
  }
  logSuccess('ui.yaml is valid.');
}

function validateQuestions(qData) {
  // Support both direct array and wrapped array
  const list = Array.isArray(qData) ? qData : qData.questions;
  
  if (!Array.isArray(list)) {
    throw new Error('questions.yaml must contain a top-level array or a "questions" key with an array.');
  }

  if (list.length !== 12) {
    throw new Error(`questions.yaml must contain exactly 12 questions. Found: ${list.length}`);
  }

  const validDimensions = ['H', 'L', 'P', 'A', 'S', 'D', 'E', 'I'];
  const optionKeys = ['a', 'b', 'c', 'd'];

  list.forEach((q, idx) => {
    const qNum = idx + 1;
    if (q.id !== qNum) {
      throw new Error(`Question at index ${idx} has incorrect id. Expected ${qNum}, found ${q.id}`);
    }
    if (!q.text || !q.text.zh || !q.text.en) {
      throw new Error(`Question ${qNum} is missing text.zh or text.en.`);
    }

    const options = q.options;
    if (!options || typeof options !== 'object') {
      throw new Error(`Question ${qNum} options must be an object map or an array.`);
    }

    optionKeys.forEach((optKey) => {
      // Support both map options: options.a, and array options: options find opt.id == key
      let opt = null;
      if (Array.isArray(options)) {
        opt = options.find(o => o.id === optKey);
      } else {
        opt = options[optKey];
      }

      if (!opt) {
        throw new Error(`Question ${qNum} is missing option "${optKey}".`);
      }
      if (!opt.text || !opt.text.zh || !opt.text.en) {
        throw new Error(`Question ${qNum} option "${optKey}" is missing text.zh or text.en.`);
      }
      if (!opt.scores || typeof opt.scores !== 'object') {
        throw new Error(`Question ${qNum} option "${optKey}" must have a scores object.`);
      }

      // Validate scores
      for (const [dim, weight] of Object.entries(opt.scores)) {
        if (!validDimensions.includes(dim)) {
          throw new Error(`Question ${qNum} option "${optKey}" has invalid score dimension "${dim}". Must be one of ${validDimensions.join(', ')}`);
        }
        if (typeof weight !== 'number') {
          throw new Error(`Question ${qNum} option "${optKey}" dimension "${dim}" weight must be a number.`);
        }
      }
    });
  });

  logSuccess('questions.yaml is valid (exactly 12 questions with balanced options).');
}

function validateResults(rData) {
  // Support both direct array and wrapped array
  const list = Array.isArray(rData) ? rData : rData.results;

  if (!Array.isArray(list)) {
    throw new Error('results.yaml must contain a top-level array or a "results" key with an array.');
  }

  if (list.length !== 16) {
    throw new Error(`results.yaml must contain exactly 16 results. Found: ${list.length}`);
  }

  const foundCodes = new Set();
  const validCodes = new Set();
  
  // Generate all possible 16 codes
  const d1 = ['H', 'L'];
  const d2 = ['P', 'A'];
  const d3 = ['S', 'D'];
  const d4 = ['E', 'I'];
  
  for (const c1 of d1) {
    for (const c2 of d2) {
      for (const c3 of d3) {
        for (const c4 of d4) {
          validCodes.add(`${c1}${c2}${c3}${c4}`);
        }
      }
    }
  }

  const textFields = [
    'summary', 'hidden_strength', 'main_risk', 'excuses', 
    'workaround', 'compatibility', 'cat_comment'
  ];

  list.forEach((res) => {
    const code = res.code;
    if (!code) {
      throw new Error('Found a result entry without a "code".');
    }
    if (!validCodes.has(code)) {
      throw new Error(`Invalid personality code: "${code}". Must be a valid 4-axis combination.`);
    }
    if (foundCodes.has(code)) {
      throw new Error(`Duplicate entry for personality code: "${code}".`);
    }
    foundCodes.add(code);

    if (!res.name || !res.name.zh || !res.name.en) {
      throw new Error(`Result "${code}" is missing name.zh or name.en.`);
    }

    textFields.forEach((field) => {
      if (!res[field] || !res[field].zh || !res[field].en) {
        throw new Error(`Result "${code}" is missing "${field}.zh" or "${field}.en".`);
      }
    });

    if (!Array.isArray(res.symptoms.zh) || res.symptoms.zh.length !== 3) {
      throw new Error(`Result "${code}" symptoms.zh must be an array of exactly 3 items.`);
    }
    if (!Array.isArray(res.symptoms.en) || res.symptoms.en.length !== 3) {
      throw new Error(`Result "${code}" symptoms.en must be an array of exactly 3 items.`);
    }
  });

  // Verify all 16 codes are covered
  for (const c of validCodes) {
    if (!foundCodes.has(c)) {
      throw new Error(`Missing personality type description for code: "${c}".`);
    }
  }

  logSuccess('results.yaml is valid (exactly 16 unique types covered with all text parameters).');
}

function run() {
  try {
    console.log('Starting validation of YAML files...');
    
    if (!fs.existsSync(QUESTIONS_PATH)) throw new Error(`Missing questions file at ${QUESTIONS_PATH}`);
    if (!fs.existsSync(RESULTS_PATH)) throw new Error(`Missing results file at ${RESULTS_PATH}`);
    if (!fs.existsSync(UI_PATH)) throw new Error(`Missing UI file at ${UI_PATH}`);

    const uiData = yaml.load(fs.readFileSync(UI_PATH, 'utf8'));
    validateUI(uiData);

    const qData = yaml.load(fs.readFileSync(QUESTIONS_PATH, 'utf8'));
    validateQuestions(qData);

    const rData = yaml.load(fs.readFileSync(RESULTS_PATH, 'utf8'));
    validateResults(rData);

    logSuccess('All files successfully validated!');
    process.exit(0);
  } catch (err) {
    logError(err.message);
    process.exit(1);
  }
}

run();
