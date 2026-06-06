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

const tbl1 = [
  0xde, 0x4d, 0x32, 0x5b, 0x9c, 0x9d, 0x47, 0x31,
  0xf6, 0x42, 0xa1, 0x48, 0xe0, 0x40, 0x1c, 0x5a
];

const tbl2 = [
  0x94, 0xf2, 0x63, 0x23, 0x73, 0xa4, 0xe2, 0x15,
  0xc8, 0x3b, 0xd8, 0xa3, 0xec, 0xc9, 0x97, 0x4c
];

const decrypted = Buffer.alloc(buf.length);

for (let i = 0; i < buf.length; i++) {
  const enc = buf[i];
  const t2 = tbl2[i & 0xf];
  const t1 = tbl1[i & 0xf];
  
  // dl = t2 ^ enc
  const dl_xor = t2 ^ enc;
  // dl = dl - t1
  const dec = (dl_xor - t1) & 0xff;
  
  decrypted[i] = dec;
}

console.log('Decrypted 256 bytes (hex):');
console.log(decrypted.toString('hex').match(/.{1,32}/g).join('\n'));
console.log('\nAs ASCII:');
console.log(decrypted.toString('ascii').replace(/[^ -~]/g, '.'));
