const fs = require('fs');
const cache = JSON.parse(fs.readFileSync('pt_translation_cache.json', 'utf8'));

const key = `"That's more like it! Now, to use our storage room, we need to place some containers in it. A storage shelf and at least two barrels should be enough."`;
console.log('Original Key:', key);
console.log('Translation:', cache[key]);
