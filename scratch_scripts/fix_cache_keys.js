const fs = require('fs');
const path = require('path');

const cachePath = path.join(__dirname, 'translation_cache.json');

if (!fs.existsSync(cachePath)) {
  console.error('Cache file not found!');
  process.exit(1);
}

console.log('Reading cache...');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
const newCache = {};

let fixedCount = 0;
let unchangedCount = 0;

for (const [key, value] of Object.entries(cache)) {
  // Convert key from Latin-1 representation of UTF-8 to correct UTF-8
  const keyBuf = Buffer.from(key, 'latin1');
  const fixedKey = keyBuf.toString('utf8');
  
  // Convert value from Latin-1 representation of UTF-8 to correct UTF-8, just in case
  // But wait, the translation was already UTF-8. Let's see if the value contains double encoding
  // If we try to convert a valid UTF-8 string using latin1 -> utf8, it might corrupt it or keep it.
  // Actually, let's check if the value was translated properly. Google Translate returns UTF-8.
  // So the value is already UTF-8. We only need to fix the key.
  
  if (fixedKey !== key) {
    fixedCount++;
  } else {
    unchangedCount++;
  }
  
  // If the fixedKey already exists, we prefer the one that is translated or keep either.
  newCache[fixedKey] = value;
}

console.log(`Conversion finished:`);
console.log(` - Fixed keys: ${fixedCount}`);
console.log(` - Unchanged keys: ${unchangedCount}`);
console.log(` - New cache size: ${Object.keys(newCache).length}`);

// Write back to cache file
fs.writeFileSync(cachePath, JSON.stringify(newCache, null, 2), 'utf8');
console.log('Cache updated successfully.');
