const fs = require('fs');

const originalPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_en\\\\message\\\\output\\\\mes_all.mes';
const fd = fs.openSync(originalPath, 'r');

const header = Buffer.alloc(12);
fs.readSync(fd, header, 0, 12, 0);
const entryCount = header.readUInt32LE(8);

const offsetBuf = Buffer.alloc(4 * (entryCount + 1));
fs.readSync(fd, offsetBuf, 0, 4 * entryCount, 12);
const offsets = [];
for (let i = 0; i < entryCount; i++) {
  offsets.push(offsetBuf.readUInt32LE(i * 4));
}
fs.closeSync(fd);

console.log('Inspecting offsets...');
let unsortedCount = 0;
let duplicatesCount = 0;

const seen = new Set();

for (let i = 0; i < entryCount; i++) {
  const off = offsets[i];
  if (seen.has(off)) {
    duplicatesCount++;
  } else {
    seen.add(off);
  }
  
  if (i > 0 && offsets[i] < offsets[i-1]) {
    unsortedCount++;
    if (unsortedCount <= 5) {
      console.log(`Unsorted offset at index ${i}: offsets[${i-1}]=${offsets[i-1]}, offsets[${i}]=${offsets[i]}`);
    }
  }
}

console.log(`Summary:`);
console.log(` - Total Entries: ${entryCount}`);
console.log(` - Unsorted offsets (i.e. offsets[i] < offsets[i-1]): ${unsortedCount}`);
console.log(` - Duplicate offsets: ${duplicatesCount}`);
