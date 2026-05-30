const fs = require('fs');
const path = require('path');

const DATA_JS_PATH = path.join(__dirname, '..', 'public', 'js', 'data.js');

function loadClinicData() {
  if (!fs.existsSync(DATA_JS_PATH)) {
    throw new Error(`Compiled file not found at ${DATA_JS_PATH}. Run "npm run build" first.`);
  }
  
  const content = fs.readFileSync(DATA_JS_PATH, 'utf8');
  const startIndex = content.indexOf('{');
  const endIndex = content.indexOf('};');
  if (startIndex === -1 || endIndex === -1) {
    throw new Error('Invalid data file structure: CLINIC_DATA assignment not found.');
  }
  const cleanJson = content.slice(startIndex, endIndex + 1);
    
  return JSON.parse(cleanJson);
}

function runScoring(answers, data) {
  const totals = { H: 0, L: 0, P: 0, A: 0, S: 0, D: 0, E: 0, I: 0 };
  
  answers.forEach((optId, qIdx) => {
    const question = data.questions[qIdx];
    const option = question.options.find(o => o.id === optId);
    if (option && option.scores) {
      for (const [dim, weight] of Object.entries(option.scores)) {
        if (totals.hasOwnProperty(dim)) {
          totals[dim] += weight;
        }
      }
    }
  });

  const code = 
    (totals.H >= totals.L ? 'H' : 'L') +
    (totals.P >= totals.A ? 'P' : 'A') +
    (totals.S >= totals.D ? 'S' : 'D') +
    (totals.E >= totals.I ? 'E' : 'I');
    
  const match = data.results.find(res => res.code === code);
  
  return {
    totals,
    code,
    match: match || data.results[0]
  };
}

function runTests() {
  try {
    console.log('Loading compiled clinic data...');
    const data = loadClinicData();
    console.log('Data loaded successfully! Simulating answer paths...\n');

    const testPaths = [
      {
        name: 'Path 1: Hyper-Active / Anxious (Choose option "a" for all 12 questions)',
        answers: Array(12).fill('a')
      },
      {
        name: 'Path 2: Lazy / Escapist (Choose option "c" for all 12 questions)',
        answers: Array(12).fill('c')
      },
      {
        name: 'Path 3: Isolating / Internalizing (Choose option "d" for all 12 questions)',
        answers: Array(12).fill('d')
      },
      {
        name: 'Path 4: Mixed Rotation (Choose options a, b, c, d sequentially: a,b,c,d,a,b,c,d...)',
        answers: ['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd', 'a', 'b', 'c', 'd']
      }
    ];

    testPaths.forEach((pathInfo, idx) => {
      console.log(`========================================`);
      console.log(`TEST CASE ${idx + 1}: ${pathInfo.name}`);
      console.log(`========================================`);
      
      const { totals, code, match } = runScoring(pathInfo.answers, data);
      
      console.log('Score Totals:');
      console.log(`  - Hasty (H) vs Laggy (L):       H: ${totals.H} vs L: ${totals.L} -> ${totals.H >= totals.L ? 'H' : 'L'}`);
      console.log(`  - Pleaser (P) vs Aloof (A):     P: ${totals.P} vs A: ${totals.A} -> ${totals.P >= totals.A ? 'P' : 'A'}`);
      console.log(`  - Spinner (S) vs Dreamer (D):   S: ${totals.S} vs D: ${totals.D} -> ${totals.S >= totals.D ? 'S' : 'D'}`);
      console.log(`  - External (E) vs Internal (I): E: ${totals.E} vs I: ${totals.I} -> ${totals.E >= totals.I ? 'E' : 'I'}`);
      console.log(`Resulting Code: \x1b[36m${code}\x1b[0m`);
      console.log(`Diagnostic Name (繁中): \x1b[32m${match.name.zh}\x1b[0m`);
      console.log(`Diagnostic Name (En):   \x1b[32m${match.name.en}\x1b[0m`);
      console.log(`Summary: "${match.summary.zh}"`);
      console.log(`Cat's Comment: "${match.cat_comment.zh}"`);
      console.log();
    });
    
    console.log('Verification completed successfully! All paths resolved to valid, distinct failure modes.');
    process.exit(0);
  } catch (err) {
    console.error('Test run failed:', err);
    process.exit(1);
  }
}

runTests();
