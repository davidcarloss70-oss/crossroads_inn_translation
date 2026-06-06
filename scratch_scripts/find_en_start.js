const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const target = Buffer.from('act14=\r\n{'); // wait, let's search just 'act14=' or 'act14=\n{'
const target1 = Buffer.from('act14=\n{');
const target2 = Buffer.from('act14=\r\n{');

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
    pos = buffer.indexOf(target1, pos + 1);
    if (pos === -1 || pos >= read) break;
    occurrences.push({ offset: offset + pos, type: 'LF' });
  }
  
  pos = -1;
  while (true) {
    pos = buffer.indexOf(target2, pos + 1);
    if (pos === -1 || pos >= read) break;
    occurrences.push({ offset: offset + pos, type: 'CRLF' });
  }
  
  offset += read - 20;
  if (read < bufferSize) break;
}

fs.closeSync(fd);

console.log(`Found ${occurrences.length} occurrences of act14=`);
occurrences.forEach(o => {
  console.log(`Offset: ${o.offset} (${o.type})`);
});
