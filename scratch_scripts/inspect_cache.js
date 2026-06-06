const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'pt_translation_cache.json');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

console.log('Total keys in cache:', Object.keys(cache).length);
console.log('Sample keys:');
console.log(Object.keys(cache).slice(0, 20));

// Let's check for any key containing "box" or "sandbox"
console.log('\nKeys containing box/sand/caixa:');
for (const [key, val] of Object.entries(cache)) {
  if (key.toLowerCase().includes('box') || key.toLowerCase().includes('sand') || val.toLowerCase().includes('caixa') || val.toLowerCase().includes('sand') || val.toLowerCase().includes('box')) {
    console.log(`"${key}" => "${val}"`);
  }
}
