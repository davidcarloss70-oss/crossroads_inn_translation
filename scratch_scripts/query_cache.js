const fs = require('fs');
const path = require('path');

const cache = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_translation_cache.json'), 'utf8'));

const words = ['Observe', 'Act with [C_fff4] , Observe with [C_fff4]1', 'Talk', 'Run', 'Check', 'Item', 'Menu'];
for (const word of words) {
  console.log(`Word: "${word}" -> Cache value: "${cache[word]}"`);
}
