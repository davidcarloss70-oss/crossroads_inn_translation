const fs = require('fs');

const activePak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(activePak, 'r');

// Read block 1
const buf1 = Buffer.alloc(100);
fs.readSync(fd, buf1, 0, 100, 2567885632);
console.log('Block 1 header in active PAK:');
console.log(buf1.toString('utf8'));

// Read block 2
const buf2 = Buffer.alloc(100);
fs.readSync(fd, buf2, 0, 100, 3753182381);
console.log('Block 2 header in active PAK:');
console.log(buf2.toString('utf8'));

fs.closeSync(fd);
