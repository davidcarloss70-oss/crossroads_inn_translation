const fs = require('fs');
const path = require('path');

const filePath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\title\\\\title01.xpc';
if (!fs.existsSync(filePath)) {
  console.error('File not found!');
  process.exit(1);
}

const fd = fs.openSync(filePath, 'r');
const buf = Buffer.alloc(100);
fs.readSync(fd, buf, 0, 100, 0);
fs.closeSync(fd);

console.log('Hex representation:');
console.log(buf.toString('hex').match(/../g).join(' '));
console.log('ASCII representation:');
console.log(buf.toString('ascii').replace(/[^ -~]/g, '.'));
