const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');

// 1. Ler cabeçalho (20 bytes)
const headerBuf = Buffer.alloc(20);
fs.readSync(fd, headerBuf, 0, 20, 0);

const magic = headerBuf.toString('ascii', 0, 3);
const ver = headerBuf.readUInt8(4);
const dummy1 = headerBuf.readUInt8(5);
const dummy2 = headerBuf.readUInt32BE(6);
const elements = headerBuf.readUInt32BE(10);
const baseOff = headerBuf.readUInt32BE(14);
const nameSize = headerBuf.readUInt16BE(18);

console.log('--- CABEÇALHO DO PAK ---');
console.log(`Magic: "${magic}"`);
console.log(`Version: ${ver}`);
console.log(`Dummy1: ${dummy1}`);
console.log(`Dummy2: ${dummy2}`);
console.log(`Elements (Count): ${elements}`);
console.log(`Base Offset: ${baseOff}`);
console.log(`Name Size (chars): ${nameSize}`);
console.log(`Name Size (bytes): ${nameSize * 2}`);

// 2. Ler tabela de nomes (começa em 20, tamanho nameSize * 2)
const namesBuf = Buffer.alloc(nameSize * 2);
fs.readSync(fd, namesBuf, 0, nameSize * 2, 20);

// Função auxiliar para ler string UTF-16 BE do namesBuf
function readStringAtCharOffset(charOffset) {
  let byteOffset = charOffset * 2;
  let str = '';
  while (byteOffset < namesBuf.length - 1) {
    const charCode = namesBuf.readUInt16BE(byteOffset);
    if (charCode === 0) break;
    str += String.fromCharCode(charCode);
    byteOffset += 2;
  }
  return str;
}

// 3. Ler tabela de metadados dos arquivos (começa em 20 + nameSize * 2)
const metaStartOffset = 20 + nameSize * 2;
const entrySize = 36; // 0x24 bytes
const metaTableBuf = Buffer.alloc(elements * entrySize);
fs.readSync(fd, metaTableBuf, 0, elements * entrySize, metaStartOffset);

console.log('\n--- ARQUIVOS E DIRETÓRIOS ENCONTRADOS (PRIMEIROS 50) ---');
for (let i = 0; i < Math.min(elements, 50); i++) {
  const byteOff = i * entrySize;
  const nameOff = metaTableBuf.readUInt32BE(byteOff);
  const prevEntry = metaTableBuf.readInt32BE(byteOff + 4);
  const nextEntry = metaTableBuf.readInt32BE(byteOff + 8);
  const subEntries = metaTableBuf.readUInt32BE(byteOff + 12);
  const offset = metaTableBuf.readUInt32BE(byteOff + 16);
  const size = metaTableBuf.readUInt32BE(byteOff + 20);
  const dummy5 = metaTableBuf.readUInt32BE(byteOff + 24);
  const dummy6 = metaTableBuf.readUInt32BE(byteOff + 28);
  const year = metaTableBuf.readUInt32BE(byteOff + 32);

  const fileName = readStringAtCharOffset(nameOff);

  console.log(`Entry #${i}:`);
  console.log(`  Name: "${fileName}" (Offset char: ${nameOff})`);
  console.log(`  PrevEntry: ${prevEntry} | NextEntry: ${nextEntry} | SubEntries: ${subEntries}`);
  console.log(`  Offset: ${offset} | Size: ${size} | Year: ${year}`);
}

fs.closeSync(fd);
