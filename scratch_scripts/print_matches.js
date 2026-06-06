const fs = require('fs');
const path = require('path');

const strings = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_strings.json'), 'utf8'));

for (const [offset, lines] of Object.entries(strings)) {
  for (const line of lines) {
    const lLower = line.toLowerCase();
    if (['observe', 'talk', 'run', 'check', 'item', 'menu'].includes(lLower)) {
      console.log('Offset:', offset, 'Line:', JSON.stringify(line));
    }
  }
}
