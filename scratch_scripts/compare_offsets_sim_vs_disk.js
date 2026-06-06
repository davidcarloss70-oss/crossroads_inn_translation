const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

const offset = 4518868658;
const size = 22925;

const buf = Buffer.alloc(100);
fs.readSync(fd, buf, 0, 100, offset);
fs.closeSync(fd);

console.log('Bytes at offset 4518868658:');
console.log(buf.toString('hex'));
console.log('ASCII:');
console.log(buf.toString('ascii').replace(/[^ -~\n\r\t]/g, '.'));
