const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const target = Buffer.from('acornCookies');

if (!fs.existsSync(pakPath)) {
  console.error(`File not found: ${pakPath}`);
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const stats = fs.statSync(pakPath);
const fileSize = stats.size;
const bufferSize = 10 * 1024 * 1024;
const buffer = Buffer.alloc(bufferSize + 20);

let offset = 0;
let occurrences = [];

while (offset < fileSize) {
  const read = fs.readSync(fd, buffer, 0, bufferSize, offset);
  if (read === 0) break;
  
  let pos = -1;
  while (true) {
    pos = buffer.indexOf(target, pos + 1);
    if (pos === -1 || pos >= read) break;
    occurrences.push(offset + pos);
  }
  
  offset += read - 20;
  if (read < bufferSize) break;
}

fs.closeSync(fd);

console.log(`Found ${occurrences.length} occurrences of acornCookies:`);
occurrences.forEach(o => {
  console.log(`Offset: ${o}`);
});
