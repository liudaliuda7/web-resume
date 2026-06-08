const text = '___RESUME_DATA_BEGIN___{"personalInfo":{"fullName":"tan "}}___RESUME_DATA_END___';
const begin = '___RESUME_DATA_BEGIN___';
const end = '___RESUME_DATA_END___';

// Test exact regex as used in code
const exactRegex = new RegExp(
  begin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
  '([\\s\\S]*?)' +
  end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
);
console.log('Exact regex source:', exactRegex.source);
console.log('Exact match:', exactRegex.test(text));

// Test simpler version
const simpleRegex = new RegExp(
  begin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
  '(.*?)' +
  end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
);
console.log('Simple regex source:', simpleRegex.source);
console.log('Simple match:', simpleRegex.test(text));

// Test with actual match
const m = text.match(simpleRegex);
console.log('Match result:', m ? m[1] : null);
