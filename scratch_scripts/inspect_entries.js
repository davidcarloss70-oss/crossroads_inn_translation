const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const offsets = [1306912482, 1561356001, 2567885832, 3525387322, 3662790163, 3740053071, 3753182601, 3787561574];

const fd = fs.openSync(pakPath, 'r');

for (const off of offsets) {
  // Let's read 500 bytes around the offset
  const readOffset = Math.max(0, off - 100);
  const buf = Buffer.alloc(1000);
  fs.readSync(fd, buf, 0, 1000, readOffset);
  
  console.log(`\n=========================================`);
  console.log(`OFFSET: ${off} (Read from ${readOffset})`);
  console.log(`=========================================`);
  
  // Clean text for display
  const text = buf.toString('utf8');
  console.log(text.substring(0, 800));
}

fs.closeSync(fd);
