const fs = require('fs');
const path = require('path');

const str1 = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_strings.json'), 'utf8'));
const str2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_strings2.json'), 'utf8'));
const cache = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_translation_cache.json'), 'utf8'));

function findPattern(data, label) {
  console.log(`\n--- Matches in ${label} ---`);
  for (const [offset, lines] of Object.entries(data)) {
    lines.forEach((line, lineIdx) => {
      const lineLower = line.toLowerCase();
      // Search English terms that might translate to "voce se acha muito esperto"
      if (lineLower.includes('smart') || lineLower.includes('think') || lineLower.includes('clever') || lineLower.includes('emily')) {
        const trans = cache[line] || 'NO_TRANSLATION';
        if (trans.toLowerCase().includes('esperto') || trans.toLowerCase().includes('esperta') || trans.toLowerCase().includes('acha') || lineLower.includes('emily')) {
          console.log(`Offset: ${offset} [Line ${lineIdx}]`);
          console.log(`  ENG: "${line}"`);
          console.log(`  PT:  "${trans}"`);
        }
      }
    });
  }
}

findPattern(str1, 'mes_strings.json');
findPattern(str2, 'mes_strings2.json');
