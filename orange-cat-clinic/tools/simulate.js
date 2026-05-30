#!/usr/bin/env node
'use strict';

/*
 * Orange Cat Personality Clinic — scoring simulator.
 *
 * Loads config.yaml, questions.yaml, results.yaml and runs the EXACT scoring
 * algorithm used by assets/app.js and build.js's reachability assumptions:
 *
 *   poleTotals = {};
 *   for each chosen option: poleTotals[poleLetter] += weight
 *   for each axis IN ORDER engine,battery,navigation,containment:
 *     a = poleTotals[poleA]||0; b = poleTotals[poleB]||0
 *     letter = a>b ? poleA : b>a ? poleB : axisTieDefault
 *     append letter
 *   code = the 4 letters joined
 *
 * Usage:
 *   node tools/simulate.js                 # run the 3 built-in demos
 *   node tools/simulate.js '[0,1,2,...]'   # 12 option indices (0-3) as JSON
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const DATA_DIR = path.join(__dirname, '..', 'data');

function loadYaml(name) {
  return yaml.load(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
}

const config = loadYaml('config.yaml');
const questions = loadYaml('questions.yaml');
const results = loadYaml('results.yaml');

// Axis order + tie defaults come straight from config (fixed order on disk).
const AXES = config.axes.map((a) => ({
  id: a.id,
  poles: a.poles.slice(),
  default: a.default,
}));

// ---------------------------------------------------------------------------
// Scoring.
// ---------------------------------------------------------------------------

// answers: array length 12, each value 0-3 (chosen option index per question).
function score(answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length) {
    throw new Error(`answers must be an array of length ${questions.length}`);
  }

  const poleTotals = {};
  answers.forEach((choice, qi) => {
    const q = questions[qi];
    if (!q || !Array.isArray(q.options)) {
      throw new Error(`question at index ${qi} is malformed`);
    }
    const opt = q.options[choice];
    if (!opt || !opt.score) {
      throw new Error(`invalid option index ${choice} for question ${q.id}`);
    }
    for (const pole of Object.keys(opt.score)) {
      poleTotals[pole] = (poleTotals[pole] || 0) + opt.score[pole];
    }
  });

  let code = '';
  for (const axis of AXES) {
    const [poleA, poleB] = axis.poles;
    const a = poleTotals[poleA] || 0;
    const b = poleTotals[poleB] || 0;
    let letter;
    if (a > b) letter = poleA;
    else if (b > a) letter = poleB;
    else letter = axis.default;
    code += letter;
  }
  return { code, poleTotals };
}

function describe(answers, label) {
  const { code } = score(answers);
  const result = results[code];
  const name = result && result.name
    ? `${result.name.zh} / ${result.name.en}`
    : '(no result found for code)';
  const prefix = label ? `${label}: ` : '';
  console.log(`${prefix}[${answers.join(',')}] -> ${code}  ${name}`);
}

// ---------------------------------------------------------------------------
// Built-in demos: deliberately chosen to land on three DIFFERENT codes.
//
// Per-axis, questions appear in file order. We pick option indices to push
// each axis decisively toward a particular pole. The exact code each demo
// yields depends on which option index maps to which pole in the data, so we
// just choose three distinct, varied answer patterns and let the algorithm
// report the (different) codes. The simulator prints whatever the data scores.
// ---------------------------------------------------------------------------

const DEMOS = [
  // Demo A: "first option" on every question.
  { label: 'demo-A', answers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // Demo B: "last option" on every question.
  { label: 'demo-B', answers: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3] },
  // Demo C: alternating middle picks.
  { label: 'demo-C', answers: [1, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 2] },
];

function runDemos() {
  console.log('Built-in demos:');
  const codes = new Set();
  for (const d of DEMOS) {
    try {
      const { code } = score(d.answers);
      codes.add(code);
      describe(d.answers, d.label);
    } catch (e) {
      console.error(`${d.label}: ERROR ${e.message}`);
    }
  }
  if (codes.size < DEMOS.length) {
    console.log(
      `\nNote: demos produced ${codes.size} distinct code(s) of ${DEMOS.length}. ` +
      'Adjust option indices or data so the built-in demos differ.'
    );
  }
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------

function main() {
  const arg = process.argv[2];
  if (arg) {
    let answers;
    try {
      answers = JSON.parse(arg);
    } catch (e) {
      console.error(`Could not parse argv as JSON array: ${e.message}`);
      process.exit(1);
    }
    try {
      describe(answers, 'input');
    } catch (e) {
      console.error(`Simulation error: ${e.message}`);
      process.exit(1);
    }
    return;
  }
  runDemos();
}

main();
