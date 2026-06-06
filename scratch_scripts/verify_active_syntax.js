const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const activePak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';

const fdOrig = fs.openSync(originalPak, 'r');
const fdActive = fs.openSync(activePak, 'r');

function checkBlockSyntax(blockId, offset, limit, lineSeparator) {
  const bufOrig = Buffer.alloc(limit);
  fs.readSync(fdOrig, bufOrig, 0, limit, offset);
  const textOrig = bufOrig.toString('utf8');
  
  const bufActive = Buffer.alloc(limit);
  fs.readSync(fdActive, bufActive, 0, limit, offset);
  const textActive = bufActive.toString('utf8');
  
  const origLines = textOrig.split(lineSeparator);
  const activeLines = textActive.split(lineSeparator);
  
  let errors = 0;
  for (let i = 0; i < Math.min(origLines.length, activeLines.length); i++) {
    const o = origLines[i];
    const p = activeLines[i];
    
    const oTicks = (o.match(/`/g) || []).length;
    const pTicks = (p.match(/`/g) || []).length;
    
    if (oTicks !== pTicks) {
      console.log(`Block ${blockId} Line ${i + 1} backtick mismatch!`);
      console.log(`Original: ${o}`);
      console.log(`Active  : ${p}`);
      errors++;
    }
  }
  console.log(`Block ${blockId} total syntax errors in active PAK: ${errors}`);
}

checkBlockSyntax(1, 2567885632, 506216, '\n');
checkBlockSyntax(2, 3753182381, 513571, '\r\n');

fs.closeSync(fdOrig);
fs.closeSync(fdActive);
