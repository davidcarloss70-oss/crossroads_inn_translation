const fs = require('fs');
const path = require('path');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';

function getStats(offset, limit, name) {
  const fd = fs.openSync(originalPak, 'r');
  const buf = Buffer.alloc(limit);
  fs.readSync(fd, buf, 0, limit, offset);
  fs.closeSync(fd);
  
  const text = buf.toString('utf8');
  const trimmed = text.trimRight();
  console.log(`=== ${name} ===`);
  console.log(`Limit: ${limit} bytes`);
  console.log(`Original text length (trimmed): ${Buffer.byteLength(trimmed, 'utf8')} bytes`);
  console.log(`Original padding/free space: ${limit - Buffer.byteLength(trimmed, 'utf8')} bytes`);
}

getStats(2567885632, 506216, 'Block 1');
getStats(3753182381, 513571, 'Block 2');
