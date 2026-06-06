const fs = require('fs');

const filePath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Jade Empire\\\\dialog.tlk';
const fd = fs.openSync(filePath, 'r');

const headerBuffer = Buffer.alloc(32);
fs.readSync(fd, headerBuffer, 0, 32, 0);

const stringCount = headerBuffer.readUInt32LE(12);
const stringEntriesOffset = headerBuffer.readUInt32LE(16);
const stringDataOffset = headerBuffer.readUInt32LE(20);

console.log(`String Count: ${stringCount}`);
console.log(`Entries Offset: ${stringEntriesOffset}`);
console.log(`Data Offset: ${stringDataOffset}`);

// Let's read the entries around 73607
const entrySize = 10;
const entriesBuffer = Buffer.alloc(entrySize * 5);
fs.readSync(fd, entriesBuffer, 0, entrySize * 5, stringEntriesOffset + 73605 * entrySize);

for (let i = 0; i < 5; i++) {
  const strRef = i + 73605;
  const offset = i * entrySize;
  const flags = entriesBuffer.readUInt32LE(offset); // 4 bytes flags/soundRef
  const strOffset = entriesBuffer.readUInt32LE(offset + 4); // 4 bytes offset
  const strLength = entriesBuffer.readUInt16LE(offset + 8); // 2 bytes length
  
  let text = '';
  if (strLength > 0) {
    const textBuffer = Buffer.alloc(strLength);
    fs.readSync(fd, textBuffer, 0, strLength, strOffset);
    // Let's decode as UTF-8
    text = textBuffer.toString('utf8');
  }
  console.log(`StrRef ${strRef}: flags=0x${flags.toString(16)}, offset=${strOffset}, len=${strLength}, text="${text.replace(/\r?\n/g, '\\n')}"`);
}

fs.closeSync(fd);
