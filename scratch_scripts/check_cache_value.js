const fs = require('fs');
const path = require('path');

const cache = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_translation_cache.json'), 'utf8'));

const testStrings = [
  "A stuffed deer's head on the wall.",
  "A hunting rifle.",
  "A hunting rifle! Amazing!",
  "A raincoat.",
  "Observe",
  "Talk",
  "Run"
];

for (const str of testStrings) {
  console.log(`String: "${str}" -> Cache: "${cache[str]}"`);
}
