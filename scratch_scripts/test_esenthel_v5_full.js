const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');

// 1. Ler os primeiros 1.320.886 bytes como tabela de strings
const stringsSize = 1320886;
const stringsBuf = Buffer.alloc(stringsSize);
fs.readSync(fd, stringsBuf, 0, stringsSize, 20); // Começa no offset 20

// Função para extrair todas as strings e seus offsets de caracteres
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
console.log(`Extraídas ${elementsCount} strings da tabela de nomes.`);

// 2. A tabela de metadados começa no offset 20 + stringsSize = 1320906
const metaStartOffset = 20 + stringsSize;
const entrySize = 48; // Assumindo 48 bytes
const metaBuf = Buffer.alloc(elementsCount * entrySize);
fs.readSync(fd, metaBuf, 0, metaBuf.length, metaStartOffset);

console.log('\nMapeando arquivos com a estrutura de 48 bytes Little Endian...');
const files = [];
let validNamesCount = 0;

for (let i = 0; i < elementsCount; i++) {
  const byteOffMeta = i * entrySize;
  if (byteOffMeta + entrySize > metaBuf.length) break;

  const nameOff = metaBuf.readUInt32LE(byteOffMeta);
  const prevEntry = metaBuf.readInt32LE(byteOffMeta + 4);
  const nextEntry = metaBuf.readInt32LE(byteOffMeta + 8);
  const subEntries = metaBuf.readUInt32LE(byteOffMeta + 12);
  const offset = metaBuf.readBigUInt64LE(byteOffMeta + 16);
  const size = metaBuf.readBigUInt64LE(byteOffMeta + 24);
  const origSize = metaBuf.readBigUInt64LE(byteOffMeta + 32);
  const hash = metaBuf.readBigUInt64LE(byteOffMeta + 40);

  // Encontrar o nome correspondente pelo nameOff
  const nameIdx = nameCharOffsets.indexOf(nameOff);
  let fileName = 'UNKNOWN';
  if (nameIdx !== -1) {
    fileName = names[nameIdx];
    validNamesCount++;
  }

  files.push({
    index: i,
    name: fileName,
    nameOff,
    prevEntry,
    nextEntry,
    subEntries,
    offset: offset.toString(),
    size: size.toString(),
    origSize: origSize.toString(),
    hash: hash.toString()
  });
}

console.log(`Mapeamento concluído. Nomes válidos encontrados: ${validNamesCount} / ${elementsCount}`);

console.log('\n--- PRIMEIROS 50 ARQUIVOS MAPEADOS ---');
for (let i = 0; i < Math.min(files.length, 50); i++) {
  const f = files[i];
  console.log(`File #${f.index}: "${f.name}" (nameOff: ${f.nameOff})`);
  console.log(`  Offset: ${f.offset} | Size: ${f.size} | OrigSize: ${f.origSize}`);
  console.log(`  PrevEntry: ${f.prevEntry} | NextEntry: ${f.nextEntry} | SubEntries: ${f.subEntries}`);
}

// Vamos buscar por arquivos com extensões comuns ou nomes que contenham texto/idioma
const txtFiles = files.filter(f => f.name !== 'UNKNOWN' && (f.name.endsWith('txt') || f.name.includes('lang') || f.name.includes('local') || f.name.includes('english') || f.name.includes('menu')));
console.log(`\nEncontrados ${txtFiles.length} arquivos relacionados a texto/idioma.`);
console.log(txtFiles.slice(0, 20));

fs.closeSync(fd);
