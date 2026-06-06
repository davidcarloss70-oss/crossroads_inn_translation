const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(1024);
const targetOffset = 28419072; // 0x01b1a800

console.log(`Lendo 1024 bytes a partir do offset: ${targetOffset} (0x${targetOffset.toString(16)})...`);
fs.readSync(fd, buf, 0, 1024, targetOffset);
fs.closeSync(fd);

console.log('\nBytes em Hex:');
console.log(buf.toString('hex').match(/.{1,32}/g).join('\n'));

console.log('\nComo ASCII:');
console.log(buf.toString('ascii').replace(/[^ -~]/g, '.'));
