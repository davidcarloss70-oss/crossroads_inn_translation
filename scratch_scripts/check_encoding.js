const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const fd = fs.openSync(originalPak, 'r');

// Read 500 bytes at 2567885632
const buf = Buffer.alloc(500);
fs.readSync(fd, buf, 0, 500, 2567885632);
fs.closeSync(fd);

console.log('Original bytes at 2567885632:');
const hex = buf.toString('hex');
console.log(hex.slice(0, 200));

// Check if it has 0d0a (CRLF) or 0a (LF)
console.log('Has CRLF (0d0a):', hex.includes('0d0a'));
console.log('Has LF (0a):', hex.includes('0a'));
