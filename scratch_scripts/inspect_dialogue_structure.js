const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const targetOffset = 2889180948;
const readStart = targetOffset - 500;
const readSize = 25000;

if (fs.existsSync(pakPath)) {
  const fd = fs.openSync(pakPath, 'r');
  const buf = Buffer.alloc(readSize);
  fs.readSync(fd, buf, 0, readSize, readStart);
  fs.closeSync(fd);
  
  // Let's find where the dialogue file starts
  // Usually, Esenthel dialogue files have a header or a specific structure
  // Let's write the 25KB chunk to a temporary file in scratch so we can examine it
  fs.writeFileSync('dialogue_chunk.bin', buf);
  console.log('Saved 25KB dialogue chunk to dialogue_chunk.bin');
} else {
  console.log('Project.pak not found');
}
