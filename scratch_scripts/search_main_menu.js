const fs = require('fs');
const path = require('path');

const strings = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_strings.json'), 'utf8'));

const menuKeywords = ['New Game', 'Load Game', 'Options', 'Exit', 'Credits', 'Start', 'Back'];

for (const [offset, lines] of Object.entries(strings)) {
  for (const line of lines) {
    for (const keyword of menuKeywords) {
      if (line === keyword) {
        console.log(`Offset: ${offset} matches exact keyword: "${line}"`);
      }
    }
  }
}
