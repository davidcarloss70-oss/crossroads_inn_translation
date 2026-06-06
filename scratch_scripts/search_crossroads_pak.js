const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const target = Buffer.from('actionBedRest=');

if (!fs.existsSync(pakPath)) {
  console.error(`File not found: ${pakPath}`);
  process.exit(1);
}

console.log('Searching for target pattern in Project.pak...');
const fd = fs.openSync(pakPath, 'r');
const stats = fs.statSync(pakPath);
const fileSize = stats.size;
const bufferSize = 10 * 1024 * 1024; // 10MB chunk size
const buffer = Buffer.alloc(bufferSize + target.length);

let bytesRead = 0;
let offset = 0;
let occurrences = [];

while (offset < fileSize) {
  const read = fs.readSync(fd, buffer, 0, bufferSize, offset);
  if (read === 0) break;
  
  // Search in the buffer
  let pos = -1;
  while (true) {
    pos = buffer.indexOf(target, pos + 1);
    if (pos === -1 || pos >= read) break;
    occurrences.push(offset + pos);
  }
  
  offset += read - target.length; // overlap to not miss matches at boundaries
  if (read < bufferSize) break;
}

fs.closeSync(fd);

console.log(`Found ${occurrences.length} occurrences:`);
occurrences.forEach(o => console.log(`Offset: ${o}`));
