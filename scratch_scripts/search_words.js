const fs = require('fs');
const path = require('path');

const str1 = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_strings.json'), 'utf8'));
const str2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_strings2.json'), 'utf8'));

function findWord(data, name) {
  const matches = [];
  for (const [offset, lines] of Object.entries(data)) {
    for (const line of lines) {
      if (line.toLowerCase().includes(name.toLowerCase())) {
        matches.push({ offset, line });
      }
    }
  }
  return matches;
}

const words = ['OBSERVE', 'TALK', 'RUN', 'Check', 'Item', 'Menu'];
for (const word of words) {
  const m1 = findWord(str1, word);
  const m2 = findWord(str2, word);
  console.log(`Word: "${word}" -> mes_all: ${m1.length} matches, mes_all2: ${m2.length} matches.`);
  if (m1.length > 0) {
    console.log(`  Sample mes_all: ${JSON.stringify(m1.slice(0, 3))}`);
  }
  if (m2.length > 0) {
    console.log(`  Sample mes_all2: ${JSON.stringify(m2.slice(0, 3))}`);
  }
}
