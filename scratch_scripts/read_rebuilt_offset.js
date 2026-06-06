const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const fd = fs.openSync(originalPak, 'r');
const buf = Buffer.alloc(513571);
fs.readSync(fd, buf, 0, 513571, 3753182381);
fs.closeSync(fd);

fs.writeFileSync('block_3753182381_exact.txt', buf);
console.log('Successfully extracted full Block 2 (513571 bytes) to block_3753182381_exact.txt');

// Let's verify the last 100 characters of the file
const text = buf.toString('utf8');
console.log('\nLast 100 characters:');
console.log(text.substring(text.length - 100));
