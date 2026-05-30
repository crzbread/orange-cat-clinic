#!/usr/bin/env node
'use strict';

/*
 * Orange Cat Personality Clinic — build tool.
 *
 * Loads the 4 hand-edited YAML source files, validates EVERYTHING (collecting
 * all errors), and on success writes assets/data.js (the committed runtime
 * bundle the static site consumes). Dependency-light: only js-yaml + node
 * builtins (fs, path).
 *
 * Usage:
 *   node tools/build.js          # validate, then write assets/data.js
 *   node tools/build.js --check  # validate only, never write
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const OUT_FILE = path.join(ROOT, 'assets', 'data.js');

const CHECK_ONLY = process.argv.includes('--check');

// ---------------------------------------------------------------------------
// Expected framework constants (the single source of truth for shape checks).
// ---------------------------------------------------------------------------

// Axes in fixed order with their two pole letters and tie default.
const AXIS_SPEC = [
  { id: 'engine', poles: ['B', 'T'], default: 'T' },
  { id: 'battery', poles: ['M', 'C'], default: 'C' },
  { id: 'navigation', poles: ['A', 'R'], default: 'A' },
  { id: 'containment', poles: ['K', 'S'], default: 'S' },
];
const AXIS_IDS = AXIS_SPEC.map((a) => a.id);

// Compute the 16 expected codes as the cartesian product in axis order.
function computeExpectedCodes() {
  let codes = [''];
  for (const axis of AXIS_SPEC) {
    const next = [];
    for (const prefix of codes) {
      for (const pole of axis.poles) {
        next.push(prefix + pole);
      }
    }
    codes = next;
  }
  return codes; // 2*2*2*2 = 16
}
const EXPECTED_CODES = computeExpectedCodes();
const EXPECTED_CODE_SET = new Set(EXPECTED_CODES);

// All 8 pole letters across the 4 axes; must be distinct.
const ALL_POLE_LETTERS = AXIS_SPEC.reduce((acc, a) => acc.concat(a.poles), []);

const UI_REQUIRED_KEYS = [
  'app_title', 'app_subtitle', 'clinic_tagline', 'intro_body', 'disclaimer',
  'start_button', 'lang_label', 'lang_zh', 'lang_en',
  'question_progress', 'back_button', 'next_button', 'see_result_button',
  'result_heading', 'label_code', 'label_summary', 'label_symptoms',
  'label_hidden_strength', 'label_main_risk', 'label_excuses', 'label_workaround',
  'label_compatibility', 'label_pairs_with', 'label_clashes_with', 'label_examiner',
  'copy_button', 'copied_toast', 'restart_button', 'share_title', 'footer_note',
];

// ---------------------------------------------------------------------------
// Validation helpers.
// ---------------------------------------------------------------------------

const errors = [];
function err(msg) {
  errors.push(msg);
}

// Generic L10n object check: must be an object with non-empty string zh & en.
// `loc` is the full prefix already including file tag, e.g. "[config] meta:".
function checkL10n(obj, loc, field) {
  const label = field ? `${loc} ${field}` : loc;
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    err(`${label} must have non-empty zh and en`);
    return false;
  }
  const okZh = typeof obj.zh === 'string' && obj.zh.trim() !== '';
  const okEn = typeof obj.en === 'string' && obj.en.trim() !== '';
  if (!okZh || !okEn) {
    err(`${label} must have non-empty zh and en`);
    return false;
  }
  return true;
}

function loadYaml(fileName) {
  const full = path.join(DATA_DIR, fileName);
  let raw;
  try {
    raw = fs.readFileSync(full, 'utf8');
  } catch (e) {
    err(`[${fileName}] root: cannot read file (${e.message})`);
    return undefined;
  }
  let doc;
  try {
    doc = yaml.load(raw);
  } catch (e) {
    err(`[${fileName}] root: YAML parse error (${e.message})`);
    return undefined;
  }
  if (doc === undefined) {
    err(`[${fileName}] root: file is empty or contains no documents`);
    return undefined;
  }
  return doc;
}

// ---------------------------------------------------------------------------
// config.yaml validation.
// ---------------------------------------------------------------------------

function validateConfig(config) {
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    err('[config] root: must be a mapping');
    return;
  }

  // meta
  if (!config.meta || typeof config.meta !== 'object') {
    err('[config] meta: missing meta');
  } else {
    checkL10n(config.meta.title, '[config] meta:', 'title');
    checkL10n(config.meta.subtitle, '[config] meta:', 'subtitle');
  }

  // axes
  const axes = config.axes;
  if (!Array.isArray(axes) || axes.length !== 4) {
    err('[config] axes: must have exactly 4 axes in order engine,battery,navigation,containment');
    // Without a well-formed axes array, skip per-axis checks.
    if (!Array.isArray(axes)) return;
  }

  for (let i = 0; i < AXIS_SPEC.length; i++) {
    const spec = AXIS_SPEC[i];
    const axis = Array.isArray(axes) ? axes[i] : undefined;
    if (!axis || typeof axis !== 'object') {
      err(`[config] axes[${i}]: id must be ${spec.id}`);
      continue;
    }
    if (axis.id !== spec.id) {
      err(`[config] axes[${i}]: id must be ${spec.id}`);
    }
    const idTag = axis.id || spec.id;

    // poles: exactly 2 uppercase letters matching the spec.
    const poles = axis.poles;
    const polesOk = Array.isArray(poles) && poles.length === 2 &&
      poles.every((p) => typeof p === 'string' && /^[A-Z]$/.test(p));
    if (!polesOk) {
      err(`[config] ${idTag}: poles must be exactly 2 uppercase letters`);
    } else if (poles[0] !== spec.poles[0] || poles[1] !== spec.poles[1]) {
      err(`[config] ${idTag}: poles must be exactly 2 uppercase letters`);
    }

    // name L10n
    checkL10n(axis.name, `[config] ${idTag}:`, 'name');

    // poleNames keys must match poles; each value L10n.
    const expectedPoleKeys = polesOk ? poles.slice() : spec.poles.slice();
    const poleNames = axis.poleNames;
    if (!poleNames || typeof poleNames !== 'object' || Array.isArray(poleNames)) {
      err(`[config] ${idTag}: poleNames keys must match poles`);
    } else {
      const keys = Object.keys(poleNames);
      const sameSet = keys.length === expectedPoleKeys.length &&
        expectedPoleKeys.every((k) => keys.includes(k));
      if (!sameSet) {
        err(`[config] ${idTag}: poleNames keys must match poles`);
      }
      for (const k of expectedPoleKeys) {
        checkL10n(poleNames[k], `[config] ${idTag}:`, `poleNames.${k}`);
      }
    }

    // default must be one of poles (and match spec default).
    const validDefaults = polesOk ? poles : spec.poles;
    if (typeof axis.default !== 'string' || !validDefaults.includes(axis.default)) {
      err(`[config] ${idTag}: default must be one of poles`);
    } else if (axis.default !== spec.default) {
      err(`[config] ${idTag}: default must be one of poles`);
    }
  }

  // The 8 pole letters across the 4 axes must be distinct.
  const seen = new Set();
  let dup = false;
  for (const letter of ALL_POLE_LETTERS) {
    if (seen.has(letter)) dup = true;
    seen.add(letter);
  }
  if (dup || seen.size !== 8) {
    err('[config] axes: the 8 pole letters must be distinct');
  }
}

// ---------------------------------------------------------------------------
// ui.yaml validation.
// ---------------------------------------------------------------------------

function validateUi(ui) {
  if (ui === null || typeof ui !== 'object' || Array.isArray(ui)) {
    err('[ui] root: must be a mapping');
    return;
  }
  for (const key of UI_REQUIRED_KEYS) {
    if (!(key in ui) || ui[key] === null || ui[key] === undefined) {
      err(`[ui] ${key}: missing required key`);
      continue;
    }
    checkL10n(ui[key], `[ui] ${key}:`, '');
  }

  // question_progress must contain {n} and {total} in both langs.
  const qp = ui.question_progress;
  if (qp && typeof qp === 'object' && !Array.isArray(qp)) {
    const zh = typeof qp.zh === 'string' ? qp.zh : '';
    const en = typeof qp.en === 'string' ? qp.en : '';
    const ok = zh.includes('{n}') && zh.includes('{total}') &&
      en.includes('{n}') && en.includes('{total}');
    if (!ok) {
      err('[ui] question_progress: zh/en must contain {n} and {total}');
    }
  }
}

// ---------------------------------------------------------------------------
// questions.yaml validation.
// ---------------------------------------------------------------------------

function validateQuestions(questions) {
  if (!Array.isArray(questions)) {
    err('[questions] root: must have exactly 12 questions');
    return;
  }
  if (questions.length !== 12) {
    err('[questions] root: must have exactly 12 questions');
  }

  const seenIds = new Set();
  const axisCounts = Object.create(null);
  for (const id of AXIS_IDS) axisCounts[id] = 0;

  questions.forEach((q, idx) => {
    const item = q && typeof q === 'object' && !Array.isArray(q) ? q : {};
    const id = typeof item.id === 'string' ? item.id : `#${idx + 1}`;
    const tag = `[questions] ${id}`;

    // id present, unique.
    if (typeof item.id !== 'string' || item.id.trim() === '' || seenIds.has(item.id)) {
      err(`${tag}: id missing or duplicate`);
    }
    if (typeof item.id === 'string') seenIds.add(item.id);

    // axis valid.
    const axisId = item.axis;
    const axisSpec = AXIS_SPEC.find((a) => a.id === axisId);
    if (!axisSpec) {
      err(`${tag}: axis must be one of engine,battery,navigation,containment`);
    } else {
      axisCounts[axisId] += 1;
    }

    // text L10n.
    checkL10n(item.text, `${tag}:`, 'text');

    // options.
    const options = item.options;
    if (!Array.isArray(options) || options.length !== 4) {
      err(`${tag}: must have exactly 4 options`);
    }

    const polesCovered = new Set();
    if (Array.isArray(options)) {
      options.forEach((opt, oi) => {
        const optTag = `${tag} opt${oi + 1}`;
        const o = opt && typeof opt === 'object' && !Array.isArray(opt) ? opt : {};
        checkL10n(o.text, `${optTag}:`, 'text');

        // score: exactly one pole key with weight in {1,2}, pole must belong
        // to this question's axis.
        const score = o.score;
        if (!score || typeof score !== 'object' || Array.isArray(score)) {
          err(`${optTag}: score must be one pole of axis with weight 1 or 2`);
          return;
        }
        const keys = Object.keys(score);
        if (keys.length !== 1) {
          err(`${optTag}: score must be one pole of axis with weight 1 or 2`);
          return;
        }
        const poleKey = keys[0];
        const weight = score[poleKey];
        const weightOk = weight === 1 || weight === 2;
        const poleOk = axisSpec ? axisSpec.poles.includes(poleKey) : false;
        if (!weightOk || !poleOk) {
          err(`${optTag}: score must be one pole of axis with weight 1 or 2`);
          return;
        }
        polesCovered.add(poleKey);
      });
    }

    // Both axis poles must appear at least once across the 4 options.
    if (axisSpec) {
      const [pa, pb] = axisSpec.poles;
      if (!polesCovered.has(pa) || !polesCovered.has(pb)) {
        err(`${tag}: both poles ${pa}/${pb} must appear in options`);
      }
    }
  });

  // Exactly 3 questions per axis.
  for (const axis of AXIS_SPEC) {
    if (axisCounts[axis.id] !== 3) {
      err(`[questions] axis ${axis.id}: must have exactly 3 questions`);
    }
  }
}

// ---------------------------------------------------------------------------
// results.yaml validation.
// ---------------------------------------------------------------------------

function validateResults(results) {
  if (results === null || typeof results !== 'object' || Array.isArray(results)) {
    err('[results] root: keys must be exactly the 16 codes');
    return;
  }

  const keys = Object.keys(results);
  const keySet = new Set(keys);

  // Detect overall shape mismatch.
  let keysMismatch = keys.length !== EXPECTED_CODES.length;

  // Unknown / extra codes.
  for (const k of keys) {
    if (!EXPECTED_CODE_SET.has(k)) {
      err(`[results] ${k}: unknown/duplicate code`);
      keysMismatch = true;
    }
  }
  // Missing codes.
  for (const code of EXPECTED_CODES) {
    if (!keySet.has(code)) {
      err(`[results] root: missing code ${code}`);
      keysMismatch = true;
    }
  }
  if (keysMismatch) {
    err('[results] root: keys must be exactly the 16 codes');
  }

  // Per-code field validation (only for recognized codes).
  for (const code of EXPECTED_CODES) {
    if (!keySet.has(code)) continue;
    const r = results[code];
    const tag = `[results] ${code}`;
    if (!r || typeof r !== 'object' || Array.isArray(r)) {
      err(`${tag}: must be a mapping`);
      continue;
    }

    checkL10n(r.name, `${tag}:`, 'name');
    checkL10n(r.summary, `${tag}:`, 'summary');

    // symptoms: array of 3-5 L10n.
    if (!Array.isArray(r.symptoms) || r.symptoms.length < 3 || r.symptoms.length > 5) {
      err(`${tag}: symptoms must have 3-5 items`);
    }
    if (Array.isArray(r.symptoms)) {
      r.symptoms.forEach((s, i) => checkL10n(s, `${tag}:`, `symptoms[${i}]`));
    }

    checkL10n(r.hidden_strength, `${tag}:`, 'hidden_strength');
    checkL10n(r.main_risk, `${tag}:`, 'main_risk');

    // common_excuses: array of 2-4 L10n.
    if (!Array.isArray(r.common_excuses) || r.common_excuses.length < 2 || r.common_excuses.length > 4) {
      err(`${tag}: common_excuses must have 2-4 items`);
    }
    if (Array.isArray(r.common_excuses)) {
      r.common_excuses.forEach((e, i) => checkL10n(e, `${tag}:`, `common_excuses[${i}]`));
    }

    checkL10n(r.workaround, `${tag}:`, 'workaround');

    // compatibility.
    const comp = r.compatibility;
    if (!comp || typeof comp !== 'object' || Array.isArray(comp)) {
      err(`${tag}: compatibility must be a mapping`);
    } else {
      const pw = comp.pairs_with;
      const cw = comp.clashes_with;
      if (typeof pw !== 'string' || !EXPECTED_CODE_SET.has(pw) || pw === code) {
        err(`${tag}: pairs_with must be a different valid code`);
      }
      if (typeof cw !== 'string' || !EXPECTED_CODE_SET.has(cw) || cw === code) {
        err(`${tag}: clashes_with must be a different valid code`);
      }
      checkL10n(comp.note, `${tag}:`, 'compatibility.note');
    }

    checkL10n(r.examiner_comment, `${tag}:`, 'examiner_comment');
  }
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------

function main() {
  const config = loadYaml('config.yaml');
  const ui = loadYaml('ui.yaml');
  const questions = loadYaml('questions.yaml');
  const results = loadYaml('results.yaml');

  if (config !== undefined) validateConfig(config);
  if (ui !== undefined) validateUi(ui);
  if (questions !== undefined) validateQuestions(questions);
  if (results !== undefined) validateResults(results);

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):\n`);
    for (const e of errors) console.error('  ' + e);
    process.exit(1);
  }

  if (CHECK_ONLY) {
    console.log('Validation passed. (--check: no output written.)');
    return;
  }

  // Build the runtime bundle.
  const dataObj = { config, ui, questions, results };
  const json = JSON.stringify(dataObj, null, 2);
  const out =
    'var CLINIC_DATA = ' + json + ';\n' +
    "if (typeof window !== 'undefined') window.CLINIC_DATA = CLINIC_DATA;\n" +
    "if (typeof module !== 'undefined') module.exports = CLINIC_DATA;\n";

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, out, 'utf8');

  // Per-axis question counts for the summary.
  const axisCounts = AXIS_IDS.map((id) => {
    const n = questions.filter((q) => q && q.axis === id).length;
    return `${id}=${n}`;
  }).join(', ');

  const bytes = Buffer.byteLength(out, 'utf8');
  console.log('Build OK.');
  console.log(`  questions: ${questions.length}`);
  console.log(`  per-axis : ${axisCounts}`);
  console.log(`  results  : ${Object.keys(results).length}`);
  console.log(`  output   : ${path.relative(ROOT, OUT_FILE)} (${bytes} bytes)`);
}

main();
