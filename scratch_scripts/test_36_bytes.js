const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');

// 1. Ler a tabela de strings (começa no offset 16, tamanho = 1320843 bytes)
const stringsStartOffset = 16;
const stringsSize = 1320843;
const stringsBuf = Buffer.alloc(stringsSize);
fs.readSync(fd, stringsBuf, 0, stringsSize, stringsStartOffset);

// Extrair strings e mapear seus offsets de caractere
const names = [];
const nameCharOffsets = [];
let byteOff = 0;

while (byteOff < stringsBuf.length - 1) {
  const charOffset = byteOff / 2;
  let str = '';
  while (byteOff < stringsBuf.length - 1) {
    const charCode = stringsBuf.readUInt16BE(byteOff);
    byteOff += 2;
    if (charCode === 0) break;
    str += String.fromCharCode(charCode);
  }
  names.push(str);
  nameCharOffsets.push(charOffset);
}

const elementsCount = names.length;
console.log(`Tabela de strings carregada: ${elementsCount} strings.`);

// 2. Metadados começam no offset 1.320.859
const metaStartOffset = 1320859;

function testStruct36(isLE) {
  const entrySize = 36;
  const metaBuf = Buffer.alloc(elementsCount * entrySize);
  fs.readSync(fd, metaBuf, 0, metaBuf.length, metaStartOffset);

  let validNamesCount = 0;
  const files = [];

  for (let i = 0; i < elementsCount; i++) {
    const byteOffMeta = i * entrySize;
    if (byteOffMeta + entrySize > metaBuf.length) break;

    const nameOff = isLE 
      ? metaBuf.readUInt32LE(byteOffMeta) 
      : metaBuf.readUInt32BE(byteOffMeta);

    const nameIdx = nameCharOffsets.indexOf(nameOff);
    if (nameIdx !== -1) {
      validNamesCount++;
      const size = isLE ? metaBuf.readUInt32LE(byteOffMeta + 20) : metaBuf.readUInt32BE(byteOffMeta + 20);
      const offset = isLE ? metaBuf.readUInt32LE(byteOffMeta + 16) : metaBuf.readUInt32BE(byteOffMeta + 16);
      files.push({ index: i, name: names[nameIdx], nameOff, size, offset });
    }
  }

  console.log(`\n=== TESTE struct 36 bytes (LE=${isLE}) ===`);
  console.log(`Correspondências válidas: ${validNamesCount} / ${elementsCount} (${((validNamesCount/elementsCount)*100).toFixed(2)}%)`);
  if (files.length > 0) {
    console.log('Primeiros 10 correspondências:');
    console.log(files.slice(0, 10));
  }
}

testStruct36(true);
testStruct36(false);

fs.closeSync(fd);
