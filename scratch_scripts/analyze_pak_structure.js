const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(1024);
fs.readSync(fd, buf, 0, 1024, 0);
fs.closeSync(fd);

console.log('--- Analisando os primeiros 128 bytes como inteiros em offsets diferentes ---');
for (let offset = 0; offset < 64; offset += 2) {
  const val16le = buf.readUInt16LE(offset);
  const val16be = buf.readUInt16BE(offset);
  let val32le = 'N/A';
  let val32be = 'N/A';
  let val64le = 'N/A';
  let val64be = 'N/A';

  if (offset + 4 <= buf.length) {
    val32le = buf.readUInt32LE(offset);
    val32be = buf.readUInt32BE(offset);
  }
  if (offset + 8 <= buf.length) {
    try {
      val64le = buf.readBigUInt64LE(offset).toString();
      val64be = buf.readBigUInt64BE(offset).toString();
    } catch (e) {
      val64le = 'Error';
      val64be = 'Error';
    }
  }

  console.log(`Offset ${String(offset).padStart(3, ' ')}:`);
  console.log(`  16-bit: LE=${val16le.toString().padStart(6, ' ')} | BE=${val16be.toString().padStart(6, ' ')}`);
  console.log(`  32-bit: LE=${val32le.toString().padStart(10, ' ')} | BE=${val32be.toString().padStart(10, ' ')}`);
  console.log(`  64-bit: LE=${val64le.toString().padStart(20, ' ')} | BE=${val64be.toString().padStart(20, ' ')}`);
}

console.log('\n--- Tentando ler strings UTF-16 a partir de offsets ---');
for (let offset = 0; offset < 100; offset++) {
  // Tenta ler string UTF-16 LE
  let strLE = '';
  for (let i = offset; i < buf.length - 1; i += 2) {
    const charCode = buf.readUInt16LE(i);
    if (charCode === 0) break;
    if (charCode >= 32 && charCode <= 126) {
      strLE += String.fromCharCode(charCode);
    } else {
      break;
    }
  }

  // Tenta ler string UTF-16 BE
  let strBE = '';
  for (let i = offset; i < buf.length - 1; i += 2) {
    const charCode = buf.readUInt16BE(i);
    if (charCode === 0) break;
    if (charCode >= 32 && charCode <= 126) {
      strBE += String.fromCharCode(charCode);
    } else {
      break;
    }
  }

  if (strLE.length > 3) {
    console.log(`Offset ${offset} UTF-16 LE string: "${strLE}"`);
  }
  if (strBE.length > 3) {
    console.log(`Offset ${offset} UTF-16 BE string: "${strBE}"`);
  }
}
