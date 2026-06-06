const fs = require('fs');
const path = require('path');

const tlkBakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Jade Empire\\\\dialog.tlk.bak';

if (!fs.existsSync(tlkBakPath)) {
  console.error('dialog.tlk.bak not found!');
  process.exit(1);
}

console.log('Searching menu strings...');
const fd = fs.openSync(tlkBakPath, 'r');
const headerBuffer = Buffer.alloc(32);
fs.readSync(fd, headerBuffer, 0, 32, 0);

const stringCount = headerBuffer.readUInt32LE(12);
const stringEntriesOffset = headerBuffer.readUInt32LE(16);

const entrySize = 10;
const chunkSize = 10000;
const results = [];

for (let chunkStart = 0; chunkStart < stringCount; chunkStart += chunkSize) {
  const currentChunkSize = Math.min(chunkSize, stringCount - chunkStart);
  const entriesBuffer = Buffer.alloc(entrySize * currentChunkSize);
  fs.readSync(fd, entriesBuffer, 0, entrySize * currentChunkSize, stringEntriesOffset + chunkStart * entrySize);

  for (let i = 0; i < currentChunkSize; i++) {
    const offset = i * entrySize;
    const strOffset = entriesBuffer.readUInt32LE(offset + 4);
    const strLength = entriesBuffer.readUInt16LE(offset + 8);

    if (strLength > 0 && strLength < 60) {
      const textBuffer = Buffer.alloc(strLength);
      fs.readSync(fd, textBuffer, 0, strLength, strOffset);
      const text = textBuffer.toString('utf8');
      
      // Let's look for exact matches or partial matches of menu options
      const lower = text.toLowerCase().trim();
      if (
        lower === 'new game' ||
        lower === 'load game' ||
        lower === 'credits' ||
        lower === 'options' ||
        lower === 'exit' ||
        lower === 'quit' ||
        lower.includes('special edition') ||
        lower.includes('version')
      ) {
        results.push({ strRef: chunkStart + i, text });
      }
    }
  }
}
fs.closeSync(fd);

console.log(`Found ${results.length} candidate menu strings:`);
results.forEach(r => {
  console.log(`StrRef ${r.strRef}: "${r.text}"`);
});
