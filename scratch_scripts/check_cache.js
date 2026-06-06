const fs = require('fs');
const path = require('path');
const cachePath = path.join(__dirname, 'translation_cache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

const key = "If Lan heard these lies... well, I don't know what she'd do. Please, see if you can get this straightened out with Ai Ling, before these rumors get back to my fiancée. ";
const val = cache[key] || cache[key.trim()];
console.log('Value in cache:', val);
