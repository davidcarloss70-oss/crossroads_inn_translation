const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';

const fd = fs.openSync(originalPak, 'r');

// Read block at 2567885632 (originally)
const buf1 = Buffer.alloc(506216);
fs.readSync(fd, buf1, 0, 506216, 2567885632);
const text1 = buf1.toString('utf8');

// Read block at 3753182381
const size2 = 3753499873 - 3753182381 - 5; // roughly 317487 bytes
const buf2 = Buffer.alloc(size2);
fs.readSync(fd, buf2, 0, size2, 3753182381);
const text2 = buf2.toString('utf8');

fs.closeSync(fd);

console.log('Original block 1 (offset 2567885632) length:', text1.length);
console.log('Original block 2 (offset 3753182381) length:', text2.length);

// Write to files to compare
fs.writeFileSync('block_2567885632.txt', text1);
fs.writeFileSync('block_3753182381.txt', text2);

// Let's see if we can find keys present in block_2567885632 but not in block_3753182381
const lines1 = text1.split('\n').map(l => l.trim()).filter(l => l.includes('='));
const lines2 = text2.split('\n').map(l => l.trim()).filter(l => l.includes('='));

console.log('Lines with "=" in block 1:', lines1.length);
console.log('Lines with "=" in block 2:', lines2.length);

// Let's print some sample keys from block 2
console.log('\nSample from block 2 (3753182381):');
console.log(text2.substring(0, 500));
