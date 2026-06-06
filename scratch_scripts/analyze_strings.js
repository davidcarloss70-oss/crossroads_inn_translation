const fs = require('fs');

const filePath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Jade Empire\\\\dialog.tlk';
const fd = fs.openSync(filePath, 'r');

const headerBuffer = Buffer.alloc(32);
fs.readSync(fd, headerBuffer, 0, 32, 0);

const stringCount = headerBuffer.readUInt32LE(12);
const stringEntriesOffset = headerBuffer.readUInt32LE(16);
const stringDataOffset = headerBuffer.readUInt32LE(20);

console.log(`Total Strings: ${stringCount}`);

const entrySize = 10;
const chunkSize = 10000;
const uniqueStrings = new Set();
let nonEmptyCount = 0;
let totalLength = 0;

for (let chunkStart = 0; chunkStart < stringCount; chunkStart += chunkSize) {
  const currentChunkSize = Math.min(chunkSize, stringCount - chunkStart);
  const entriesBuffer = Buffer.alloc(entrySize * currentChunkSize);
  fs.readSync(fd, entriesBuffer, 0, entrySize * currentChunkSize, stringEntriesOffset + chunkStart * entrySize);

  for (let i = 0; i < currentChunkSize; i++) {
    const offset = i * entrySize;
    const flags = entriesBuffer.readUInt32LE(offset);
    const strOffset = entriesBuffer.readUInt32LE(offset + 4);
    const strLength = entriesBuffer.readUInt16LE(offset + 8);

    if (strLength > 0) {
      nonEmptyCount++;
      const textBuffer = Buffer.alloc(strLength);
      fs.readSync(fd, textBuffer, 0, strLength, strOffset);
      const text = textBuffer.toString('latin1').trim();
      if (text.length > 0) {
        uniqueStrings.add(text);
        totalLength += text.length;
      }
    }
  }
}

fs.closeSync(fd);

console.log(`Non-empty strings count: ${nonEmptyCount}`);
console.log(`Unique non-empty strings count: ${uniqueStrings.size}`);
console.log(`Average length of unique strings: ${(totalLength / uniqueStrings.size).toFixed(1)} characters`);
