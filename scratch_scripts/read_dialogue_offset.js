const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const targetOffset = 2889180948;
const readStart = targetOffset - 1000;
const readSize = 4000;

if (fs.existsSync(pakPath)) {
  const fd = fs.openSync(pakPath, 'r');
  const buf = Buffer.alloc(readSize);
  fs.readSync(fd, buf, 0, readSize, readStart);
  fs.closeSync(fd);
  
  console.log(`=== Reading 4000 bytes around offset ${targetOffset} ===`);
  console.log('ASCII Content:');
  console.log(buf.toString('ascii').replace(/[^ -~]/g, '.'));
} else {
  console.log('Project.pak not found');
}
