const fs = require('fs');

const filePath = 'C:\\Program Files (x86)\\GOG Galaxy\\Games\\Jade Empire\\dialog.tlk';
const fd = fs.openSync(filePath, 'r');

const headerBuffer = Buffer.alloc(32);
fs.readSync(fd, headerBuffer, 0, 32, 0);

const stringCount = headerBuffer.readUInt32LE(12);
const stringEntriesOffset = headerBuffer.readUInt32LE(16);
const stringDataOffset = headerBuffer.readUInt32LE(20);

console.log(`String Count: ${stringCount}`);
console.log(`Entries Offset: ${stringEntriesOffset}`);
console.log(`Data Offset: ${stringDataOffset}`);

// Let's read the first 30 entries
const entrySize = 10;
const entriesBuffer = Buffer.alloc(entrySize * 30);
fs.readSync(fd, entriesBuffer, 0, entrySize * 30, stringEntriesOffset);

for (let i = 0; i < 30; i++) {
  const offset = i * entrySize;
  const flags = entriesBuffer.readUInt16LE(offset);
  const strOffset = entriesBuffer.readUInt32LE(offset + 2);
  const strLength = entriesBuffer.readUInt32LE(offset + 6);
  
  let text = '';
  if (strLength > 0 && (flags & 1)) {
    const textBuffer = Buffer.alloc(strLength);
    fs.readSync(fd, textBuffer, 0, strLength, stringDataOffset + strOffset);
    // Let's decode as UTF-8 or ASCII or UTF-16?
    // Let's try UTF-8 first, or ISO-8859-1 (latin1) since it's an old game.
    text = textBuffer.toString('latin1');
  }
  console.log(`StrRef ${i}: flags=${flags}, offset=${strOffset}, len=${strLength}, text="${text.replace(/\r?\n/g, '\\n')}"`);
}

fs.closeSync(fd);
