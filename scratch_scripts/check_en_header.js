const fs = require('fs');

const orig = fs.readFileSync('en_text.txt', 'utf8').substring(0, 506216);
const patched = fs.readFileSync('pt_text.txt', 'utf8');

const origLines = orig.split('\n');
const patchedLines = patched.split('\n');

console.log(`Original lines: ${origLines.length}, Patched lines: ${patchedLines.length}`);

let errors = 0;
for (let i = 0; i < Math.min(origLines.length, patchedLines.length); i++) {
  const o = origLines[i];
  const p = patchedLines[i];
  
  const oTicks = (o.match(/`/g) || []).length;
  const pTicks = (p.match(/`/g) || []).length;
  
  if (oTicks !== pTicks) {
    console.log(`Line ${i + 1} backtick mismatch!`);
    console.log(`Original: ${o}`);
    console.log(`Patched : ${p}`);
    errors++;
  }
}

console.log(`Total syntax errors found in Block 1: ${errors}`);
