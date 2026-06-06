const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(32);
fs.readSync(fd, buf, 0, 32, 0);
fs.closeSync(fd);

console.log('Header raw bytes:', buf.toString('hex'));

const magic = buf.toString('ascii', 0, 3);
const ver = buf.readUInt8(4);
const dummy1 = buf.readUInt8(5);
const dummy2 = buf.readUInt32LE(6);
const elements = buf.readUInt32LE(10);
const baseOff = buf.readUInt32LE(14);
const dummy3 = buf.readUInt32LE(18);
const nameSize = buf.readUInt32LE(22);

console.log(`Magic: "${magic}"`);
console.log(`Version: ${ver}`);
console.log(`Dummy1: ${dummy1}`);
console.log(`Dummy2: ${dummy2}`);
console.log(`Elements (Count): ${elements}`);
console.log(`Base Offset: ${baseOff}`);
console.log(`Dummy3: ${dummy3}`);
console.log(`Name Size: ${nameSize}`);
