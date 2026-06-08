const text = '_ _ _ R E S U M E _ D A T A _ B E G I N _ _ _ { "p":1 } _ _ _ R E S U M E _ D A T A _ E N D _ _ _';
const begin = '___RESUME_DATA_BEGIN___';
const end = '___RESUME_DATA_END___';

// Test 1: exact
const exact = new RegExp(
  begin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
  '([\\s\\S]*?)' +
  end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
);
console.log('Exact match:', exact.test(text));

// Test 2: with \\s in string (becomes \s in regex)
const spacePattern = '[\\s\\u00A0]*';
const spacedBegin = begin.split('').join(spacePattern);
const spacedEnd = end.split('').join(spacePattern);
const spaced = new RegExp(spacedBegin + '([\\s\\S]*?)' + spacedEnd);
console.log('Spaced regex source:', spaced.source.slice(0, 80));
console.log('Spaced match:', spaced.test(text));

// Test 3: with actual \s in string (becomes s in regex)
const spacePattern2 = '[\s\u00A0]*';
const spacedBegin2 = begin.split('').join(spacePattern2);
const spacedEnd2 = end.split('').join(spacePattern2);
const spaced2 = new RegExp(spacedBegin2 + '([\\s\\S]*?)' + spacedEnd2);
console.log('Spaced2 regex source:', spaced2.source.slice(0, 80));
console.log('Spaced2 match:', spaced2.test(text));
