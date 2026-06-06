const fs = require('fs');
const path = require('path');

const tlkBakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Jade Empire\\\\dialog.tlk.bak';
const cachePath = path.join(__dirname, 'translation_cache.json');

if (!fs.existsSync(tlkBakPath)) {
  console.error('dialog.tlk.bak not found!');
  process.exit(1);
}

if (!fs.existsSync(cachePath)) {
  console.error('translation_cache.json not found!');
  process.exit(1);
}

console.log('Reading original strings from dialog.tlk.bak...');
const fd = fs.openSync(tlkBakPath, 'r');
const headerBuffer = Buffer.alloc(32);
fs.readSync(fd, headerBuffer, 0, 32, 0);

const stringCount = headerBuffer.readUInt32LE(12);
const stringEntriesOffset = headerBuffer.readUInt32LE(16);

const entrySize = 10;
const chunkSize = 10000;
const originalStrings = new Set();

for (let chunkStart = 0; chunkStart < stringCount; chunkStart += chunkSize) {
  const currentChunkSize = Math.min(chunkSize, stringCount - chunkStart);
  const entriesBuffer = Buffer.alloc(entrySize * currentChunkSize);
  fs.readSync(fd, entriesBuffer, 0, entrySize * currentChunkSize, stringEntriesOffset + chunkStart * entrySize);

  for (let i = 0; i < currentChunkSize; i++) {
    const offset = i * entrySize;
    const strOffset = entriesBuffer.readUInt32LE(offset + 4);
    const strLength = entriesBuffer.readUInt16LE(offset + 8);

    if (strLength > 0) {
      const textBuffer = Buffer.alloc(strLength);
      fs.readSync(fd, textBuffer, 0, strLength, strOffset);
      const text = textBuffer.toString('utf8');
      originalStrings.add(text);
    }
  }
}
fs.closeSync(fd);
console.log(`Extracted ${originalStrings.size} unique original English strings.`);

console.log('Loading cache...');
const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
const cleanedCache = {};

let keptCount = 0;
let removedCount = 0;

for (const [key, value] of Object.entries(cache)) {
  // We keep the key if it exists in the original English strings set,
  // or if it is non-translatable (like numbers or tags) which are also in the originalStrings set
  if (originalStrings.has(key)) {
    cleanedCache[key] = value;
    keptCount++;
  } else {
    removedCount++;
  }
}

console.log(`Cleaning results:`);
console.log(` - Kept keys: ${keptCount}`);
console.log(` - Removed keys: ${removedCount}`);
console.log(` - Cleaned cache size: ${Object.keys(cleanedCache).length}`);

fs.writeFileSync(cachePath, JSON.stringify(cleanedCache, null, 2), 'utf8');
console.log('Cache cleaned and saved successfully.');
