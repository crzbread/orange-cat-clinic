import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

const root = process.cwd();
const validateOnly = process.argv.includes("--validate-only");
const locales = ["zh-Hant", "en"];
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

function readYaml(file) {
  const fullPath = path.join(root, file);
  return YAML.parse(fs.readFileSync(fullPath, "utf8"));
}

function fail(errors, pathName, message) {
  errors.push(`${pathName}: ${message}`);
}

function assertLocalized(errors, value, pathName, options = {}) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(errors, pathName, "Expected localized object with zh-Hant and en.");
    return;
  }

  locales.forEach((locale) => {
    const text = value[locale];
    if (options.array) {
      if (!Array.isArray(text) || text.length === 0) {
        fail(errors, `${pathName}.${locale}`, "Expected a non-empty array.");
        return;
      }
      text.forEach((item, index) => {
        if (typeof item !== "string" || item.trim() === "") {
          fail(errors, `${pathName}.${locale}[${index}]`, "Expected a non-empty string.");
        }
      });
      return;
    }

    if (typeof text !== "string" || text.trim() === "") {
      fail(errors, `${pathName}.${locale}`, "Expected a non-empty string.");
    }
  });

  Object.keys(value).forEach((locale) => {
    if (!locales.includes(locale)) {
      fail(errors, `${pathName}.${locale}`, `Unsupported locale "${locale}".`);
    }
  });
}

function placeholders(text) {
  return [...String(text).matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((match) => match[1]).sort();
}

function assertPlaceholderParity(errors, value, pathName) {
  const zh = placeholders(value?.["zh-Hant"] || "");
  const en = placeholders(value?.en || "");
  if (zh.join(",") !== en.join(",")) {
    fail(errors, pathName, `Placeholder mismatch. zh-Hant uses {${zh.join("}, {")}}; en uses {${en.join("}, {")}}.`);
  }
}

function validate(config, uiData, questionData, resultData) {
  const errors = [];

  if (config.schemaVersion !== 1) {
    fail(errors, "data/config.yaml schemaVersion", "Expected schemaVersion 1.");
  }
  if (config.defaultLocale !== "zh-Hant") {
    fail(errors, "data/config.yaml defaultLocale", "Expected zh-Hant.");
  }
  if (JSON.stringify(config.locales) !== JSON.stringify(locales)) {
    fail(errors, "data/config.yaml locales", "Expected [zh-Hant, en].");
  }
  const dimensions = Array.isArray(config.dimensions) ? config.dimensions : [];
  if (!Array.isArray(config.dimensions) || dimensions.length !== 4) {
    fail(errors, "data/config.yaml dimensions", `Expected exactly 4 dimensions, found ${Array.isArray(config.dimensions) ? dimensions.length : typeof config.dimensions}.`);
  }

  const dimensionById = new Map();
  const traitToDimension = new Map();
  dimensions.forEach((dimension, index) => {
    if (dimensionById.has(dimension.id)) {
      fail(errors, `data/config.yaml dimensions[${index}].id`, `Duplicate dimension id "${dimension.id}".`);
    }
    dimensionById.set(dimension.id, dimension);
    [dimension.left, dimension.right].forEach((trait) => {
      if (traitToDimension.has(trait)) {
        fail(errors, `data/config.yaml dimensions[${index}]`, `Duplicate trait "${trait}".`);
      }
      traitToDimension.set(trait, dimension.id);
    });
    assertLocalized(errors, dimension.label, `data/config.yaml dimensions[${index}].label`);
    assertLocalized(errors, dimension.traits?.[dimension.left], `data/config.yaml dimensions[${index}].traits.${dimension.left}`);
    assertLocalized(errors, dimension.traits?.[dimension.right], `data/config.yaml dimensions[${index}].traits.${dimension.right}`);
  });

  assertLocalized(errors, uiData.meta?.title, "data/ui.yaml meta.title");
  assertLocalized(errors, uiData.meta?.description, "data/ui.yaml meta.description");
  requiredUiKeys.forEach((key) => {
    assertLocalized(errors, uiData.ui?.[key], `data/ui.yaml ui.${key}`);
  });
  ["progressLabel", "copyTemplate"].forEach((key) => assertPlaceholderParity(errors, uiData.ui?.[key], `data/ui.yaml ui.${key}`));

  const questions = Array.isArray(questionData.questions) ? questionData.questions : [];
  if (!Array.isArray(questionData.questions) || questions.length !== 12) {
    fail(errors, "data/questions.yaml questions", `Expected exactly 12 questions, found ${Array.isArray(questionData.questions) ? questions.length : typeof questionData.questions}.`);
  }

  const expectedQuestionDimensions = ["schedule", "schedule", "schedule", "social", "social", "social", "crisis", "crisis", "crisis", "stimulation", "stimulation", "stimulation"];
  const questionIds = new Set();
  questions.forEach((question, index) => {
    if (questionIds.has(question.id)) {
      fail(errors, `data/questions.yaml questions[${index}].id`, `Duplicate question id "${question.id}".`);
    }
    questionIds.add(question.id);
    if (question.dimension !== expectedQuestionDimensions[index]) {
      fail(errors, `data/questions.yaml questions[${index}].dimension`, `Expected "${expectedQuestionDimensions[index]}", found "${question.dimension}".`);
    }
    assertLocalized(errors, question.text, `data/questions.yaml questions[${index}].text`);
    if (!Array.isArray(question.options) || question.options.length !== 4) {
      fail(errors, `data/questions.yaml questions[${index}].options`, "Expected exactly 4 options.");
      return;
    }
    const optionIds = new Set();
    const dimension = dimensionById.get(question.dimension);
    const expected = [
      [dimension?.left, 2],
      [dimension?.left, 1],
      [dimension?.right, 1],
      [dimension?.right, 2]
    ];
    question.options.forEach((option, optionIndex) => {
      if (optionIds.has(option.id)) {
        fail(errors, `data/questions.yaml questions[${index}].options[${optionIndex}].id`, `Duplicate option id "${option.id}".`);
      }
      optionIds.add(option.id);
      assertLocalized(errors, option.text, `data/questions.yaml questions[${index}].options[${optionIndex}].text`);
      const [expectedTrait, expectedWeight] = expected[optionIndex] || [];
      if (option.trait !== expectedTrait || option.weight !== expectedWeight) {
        fail(errors, `data/questions.yaml questions[${index}].options[${optionIndex}]`, `Expected ${expectedTrait} +${expectedWeight}.`);
      }
    });
  });

  const resultCodes = new Set();
  const expectedCodes = allCodes(dimensions);
  const results = Array.isArray(resultData.results) ? resultData.results : [];
  if (!Array.isArray(resultData.results) || results.length !== 16) {
    fail(errors, "data/results.yaml results", `Expected exactly 16 results, found ${Array.isArray(resultData.results) ? results.length : typeof resultData.results}.`);
  }
  results.forEach((result, index) => {
    if (resultCodes.has(result.code)) {
      fail(errors, `data/results.yaml results[${index}].code`, `Duplicate result code "${result.code}".`);
    }
    resultCodes.add(result.code);
    if (!expectedCodes.includes(result.code)) {
      fail(errors, `data/results.yaml results[${index}].code`, `Unknown result code "${result.code}".`);
    }
    resultFields.forEach((field) => {
      assertLocalized(errors, result[field], `data/results.yaml results[${index}].${field}`, {
        array: ["symptoms", "commonExcuses"].includes(field)
      });
    });
  });
  expectedCodes.forEach((code) => {
    if (!resultCodes.has(code)) {
      fail(errors, "data/results.yaml results", `Missing result for "${code}".`);
    }
  });

  return errors;
}

function allCodes(dimensions) {
  return dimensions.reduce((codes, dimension) => {
    const traits = [dimension.left, dimension.right];
    return codes.flatMap((code) => traits.map((trait) => (code ? `${code}-${trait}` : trait)));
  }, [""]);
}

const config = readYaml("data/config.yaml");
const uiData = readYaml("data/ui.yaml");
const questionData = readYaml("data/questions.yaml");
const resultData = readYaml("data/results.yaml");
const errors = validate(config, uiData, questionData, resultData);

if (errors.length > 0) {
  console.error(`Data validation failed with ${errors.length} error(s):`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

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

if (!validateOnly) {
  const js = `export const quizData = ${JSON.stringify(data, null, 2)};\n`;
  fs.writeFileSync(path.join(root, "src/data.generated.js"), js);
  fs.writeFileSync(path.join(root, "src/data.generated.json"), `${JSON.stringify(data, null, 2)}\n`);
}

console.log("Data validation passed.");
if (!validateOnly) {
  console.log("Generated src/data.generated.js and src/data.generated.json.");
}
