const fs = require('fs');
const path = require('path');

const cache = JSON.parse(fs.readFileSync(path.join(__dirname, 'mes_translation_cache.json'), 'utf8'));

for (const [key, val] of Object.entries(cache)) {
  if (val.toLowerCase().includes('esperto') || val.toLowerCase().includes('voce se acha')) {
    console.log(`Key: "${key}" -> Val: "${val}"`);
  }
}
