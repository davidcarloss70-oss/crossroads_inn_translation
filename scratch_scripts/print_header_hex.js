const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

const buf = Buffer.alloc(64);
fs.readSync(fd, buf, 0, 64, 0);
fs.closeSync(fd);

console.log('--- CABEÇALHO DO PAK (64 BYTES) ---');
console.log('Hex:', buf.toString('hex'));

console.log('\n--- LEITURAS DE 32-BIT LE ---');
for (let i = 0; i <= 60; i += 4) {
  console.log(`Offset ${i}: ${buf.readUInt32LE(i)} (0x${buf.readUInt32LE(i).toString(16)})`);
}

console.log('\n--- LEITURAS DE 32-BIT BE ---');
for (let i = 0; i <= 60; i += 4) {
  console.log(`Offset ${i}: ${buf.readUInt32BE(i)} (0x${buf.readUInt32BE(i).toString(16)})`);
}

console.log('\n--- LEITURAS DE 64-BIT LE ---');
for (let i = 0; i <= 56; i += 8) {
  console.log(`Offset ${i}: ${buf.readBigUInt64LE(i)} (0x${buf.readBigUInt64LE(i).toString(16)})`);
}
