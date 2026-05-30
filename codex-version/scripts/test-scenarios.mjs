import { quizData } from "../src/data.generated.js";
import { answerPathFromOptionIds, scoreAnswers } from "../src/scoring.js";

const scenarios = [
  {
    name: "all strong-left answers",
    options: Array(12).fill("a"),
    expected: "TK-RD-DM-RC"
  },
  {
    name: "all strong-right answers",
    options: Array(12).fill("d"),
    expected: "FF-SB-AL-NV"
  },
  {
    name: "mixed practical broadcaster",
    options: ["a", "b", "a", "d", "c", "d", "a", "b", "a", "d", "c", "d"],
    expected: "TK-SB-DM-NV"
  }
];

for (const scenario of scenarios) {
  const answers = answerPathFromOptionIds(quizData, scenario.options);
  const scored = scoreAnswers(quizData, answers);
  if (scored.code !== scenario.expected) {
    console.error(`${scenario.name}: expected ${scenario.expected}, got ${scored.code}`);
    process.exit(1);
  }
  console.log(`${scenario.name}: ${scored.code} -> ${scored.result.name.en}`);
}

console.log("Scenario tests passed.");
