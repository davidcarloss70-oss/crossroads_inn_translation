const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const fd = fs.openSync(originalPak, 'r');
const buf = Buffer.alloc(30);
fs.readSync(fd, buf, 0, 30, 3753182381 + 317477);
fs.closeSync(fd);

console.log('Original bytes after text ends (Hex):');
console.log(buf.toString('hex'));
console.log('Original bytes after text ends (ASCII):');
console.log(buf.toString('ascii').replace(/[^ -~\n\r\t]/g, '.'));
