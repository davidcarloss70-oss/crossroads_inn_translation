const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';

// We know from the scan that Dialogue0 is at offset 2889180948
const dialogue0Offset = 2889180948;

if (fs.existsSync(pakPath)) {
  const fd = fs.openSync(pakPath, 'r');
  const readStart = dialogue0Offset - 1500;
  const buf = Buffer.alloc(2000);
  fs.readSync(fd, buf, 0, 2000, readStart);
  fs.closeSync(fd);
  
  console.log('=== Bytes before Dialogue0 (relative offsets) ===');
  // Dialogue0 starts at relative offset 1500 in this buffer
  // Let's print the hex and ascii from 0 to 1600
  for (let i = 0; i < 1600; i += 16) {
    const slice = buf.slice(i, i + 16);
    const hex = slice.toString('hex');
    const ascii = slice.toString('ascii').replace(/[^ -~]/g, '.');
    const relOffset = i - 1500;
    console.log(`${relOffset.toString().padStart(6)}: ${hex.padEnd(32)} | ${ascii}`);
  }
} else {
  console.log('Project.pak not found');
}
