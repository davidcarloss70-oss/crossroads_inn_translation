const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');

// 1. Ler a tabela de strings (tamanho exato = 1.320.839 bytes, começa no offset 20)
const stringsSize = 1320839;
const stringsBuf = Buffer.alloc(stringsSize);
fs.readSync(fd, stringsBuf, 0, stringsSize, 20);

// Extrair todas as strings com seus respectivos offsets de caractere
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

// 2. A tabela de metadados começa no offset 1.320.859 (20 + 1.320.839)
const metaStartOffset = 1320859;
const entrySize = 48;
// Queremos ler todas as entradas. Como cada string na tabela de nomes corresponde a uma entrada:
const metaBuf = Buffer.alloc(elementsCount * entrySize);
fs.readSync(fd, metaBuf, 0, metaBuf.length, metaStartOffset);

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

// Salva o resultado em um JSON para análise detalhada
fs.writeFileSync('pak_mapped_files.json', JSON.stringify(files, null, 2), 'utf8');
console.log('Mapeamento salvo em pak_mapped_files.json');

// Buscar por arquivos com extensões interessantes (xml, txt, csv, etc.) nos nomes válidos
const textFiles = files.filter(f => f.name !== 'UNKNOWN' && (f.name.endsWith('txt') || f.name.includes('txt') || f.name.includes('lang') || f.name.includes('local') || f.name.includes('english') || f.name.includes('dialog') || f.name.includes('menu')));
console.log(`\nEncontrados ${textFiles.length} arquivos que parecem conter texto/traduções.`);

// Imprime os primeiros 30 arquivos de texto
console.log('\nPrimeiros 30 arquivos de texto:');
textFiles.slice(0, 30).forEach(f => {
  console.log(`File #${f.index}: "${f.name}" | Size: ${f.size} | Offset: ${f.offset}`);
});

fs.closeSync(fd);
