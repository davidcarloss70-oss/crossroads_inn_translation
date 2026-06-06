const fs = require('fs');

const orig = fs.readFileSync('block_3753182381_exact.txt', 'utf8');
const patched = fs.readFileSync('pt_text2.txt', 'utf8');

const origLines = orig.split('\r\n');
const patchedLines = patched.split('\r\n');

console.log(`Original lines: ${origLines.length}, Patched lines: ${patchedLines.length}`);

if (origLines.length !== patchedLines.length) {
  console.log('Line count mismatch!');
}

let errors = 0;
for (let i = 0; i < Math.min(origLines.length, patchedLines.length); i++) {
  const o = origLines[i];
  const p = patchedLines[i];
  
  // Count backticks in both
  const oTicks = (o.match(/`/g) || []).length;
  const pTicks = (p.match(/`/g) || []).length;
  
  if (oTicks !== pTicks) {
    console.log(`Line ${i + 1} backtick mismatch!`);
    console.log(`Original: ${o}`);
    console.log(`Patched : ${p}`);
    errors++;
  }
  
  // Count braces
  const oBracesOpen = (o.match(/\{/g) || []).length;
  const pBracesOpen = (p.match(/\{/g) || []).length;
  const oBracesClose = (o.match(/\}/g) || []).length;
  const pBracesClose = (p.match(/\}/g) || []).length;
  
  if (oBracesOpen !== pBracesOpen || oBracesClose !== pBracesClose) {
    console.log(`Line ${i + 1} brace mismatch!`);
    console.log(`Original: ${o}`);
    console.log(`Patched : ${p}`);
    errors++;
  }
}

console.log(`Total syntax errors found: ${errors}`);
