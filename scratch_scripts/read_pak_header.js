const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(256);
fs.readSync(fd, buf, 0, 256, 0);
fs.closeSync(fd);

console.log('First 256 bytes of Project.pak (hex):');
console.log(buf.toString('hex').match(/.{1,32}/g).join('\n'));
console.log('\nAs ASCII:');
console.log(buf.toString('ascii').replace(/[^ -~]/g, '.'));
