export function createInitialScores(dimensions) {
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

export function scoreAnswers(data, answers) {
  const missing = data.questions.filter((question) => !answers[question.id]);
  if (missing.length > 0) {
    throw new Error(`Cannot score incomplete answers. Missing: ${missing.map((question) => question.id).join(", ")}.`);
  }

  const scores = createInitialScores(data.dimensions);
  const evidence = {};

  data.questions.forEach((question, index) => {
    const optionId = answers[question.id];
    const option = question.options.find((item) => item.id === optionId);

    if (!option) {
      throw new Error(`Cannot score unknown option "${optionId}" for question "${question.id}".`);
    }

    scores[question.dimension][option.trait] += option.weight;
    evidence[question.dimension] = evidence[question.dimension] || [];
    evidence[question.dimension].push({
      questionIndex: index,
      trait: option.trait,
      weight: option.weight
    });
  });

  const traits = data.dimensions.map((dimension) => {
    const leftScore = scores[dimension.id][dimension.left];
    const rightScore = scores[dimension.id][dimension.right];

    if (leftScore > rightScore) {
      return dimension.left;
    }

    if (rightScore > leftScore) {
      return dimension.right;
    }

    return breakTie(dimension, evidence[dimension.id] || []);
  });

  const code = traits.join("-");
  const result = data.results.find((item) => item.code === code);

  if (!result) {
    throw new Error(`No result found for code "${code}".`);
  }

  return {
    code,
    result,
    scores,
    traits
  };
}

function breakTie(dimension, evidence) {
  const strongest = [...evidence].sort((a, b) => {
    if (b.weight !== a.weight) {
      return b.weight - a.weight;
    }

    return b.questionIndex - a.questionIndex;
  })[0];

  return strongest?.trait || dimension.right;
}

export function answerPathFromOptionIds(data, optionIds) {
  return Object.fromEntries(data.questions.map((question, index) => [question.id, optionIds[index]]));
}
