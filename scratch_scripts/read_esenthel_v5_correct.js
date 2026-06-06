const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');

// 1. Ler a tabela de strings (tamanho = 1.320.841 bytes, começa no offset 18)
const stringsStartOffset = 18;
const stringsSize = 1320841;
const stringsBuf = Buffer.alloc(stringsSize);
fs.readSync(fd, stringsBuf, 0, stringsSize, stringsStartOffset);

// Extrair strings em UTF-16 BE (Big Endian)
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
console.log(`Tabela de strings carregada: ${elementsCount} nomes de arquivos.`);

// 2. Tabela de metadados começa em 1.320.859 (16 + 1.320.843)
const metaStartOffset = 1320859;
const entrySize = 48;
const metaBuf = Buffer.alloc(elementsCount * entrySize);
fs.readSync(fd, metaBuf, 0, metaBuf.length, metaStartOffset);

const files = [];
let validNamesCount = 0;

for (let i = 0; i < elementsCount; i++) {
  const byteOffMeta = i * entrySize;
  if (byteOffMeta + entrySize > metaBuf.length) break;

  const nameOff = metaBuf.readUInt32LE(byteOffMeta);         // Offset 0
  const prevEntry = metaBuf.readInt32LE(byteOffMeta + 4);    // Offset 4
  const size = metaBuf.readBigUInt64LE(byteOffMeta + 8);      // Offset 8 (64-bit LE)
  const offset = metaBuf.readBigUInt64LE(byteOffMeta + 16);   // Offset 16 (64-bit LE)
  const origSize = metaBuf.readBigUInt64LE(byteOffMeta + 24); // Offset 24 (64-bit LE)
  const hash = metaBuf.readBigUInt64LE(byteOffMeta + 32);     // Offset 32 (64-bit LE)
  const time = metaBuf.readBigUInt64LE(byteOffMeta + 40);     // Offset 40 (64-bit LE)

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
    size: size.toString(),
    offset: offset.toString(),
    origSize: origSize.toString(),
    hash: hash.toString(),
    time: time.toString()
  });
}

console.log(`Mapeamento concluído. Nomes válidos encontrados: ${validNamesCount} / ${elementsCount}`);

// Salva o JSON mapeado
fs.writeFileSync('pak_mapped_files_correct.json', JSON.stringify(files, null, 2), 'utf8');
console.log('Mapeamento correto salvo em pak_mapped_files_correct.json');

// Buscar por arquivos relacionados a texto/configurações/idiomas nos nomes válidos
const textFiles = files.filter(f => f.name !== 'UNKNOWN' && (f.name.endsWith('txt') || f.name.includes('txt') || f.name.includes('lang') || f.name.includes('local') || f.name.includes('english') || f.name.includes('dialog') || f.name.includes('menu') || f.name.includes('translation') || f.name.includes('locale')));
console.log(`\nEncontrados ${textFiles.length} arquivos relacionados a texto/idioma.`);

if (textFiles.length > 0) {
  console.log('\nPrimeiros 20 arquivos de texto encontrados:');
  textFiles.slice(0, 20).forEach(f => {
    console.log(`File #${f.index}: "${f.name}" | Size: ${f.size} | Offset: ${f.offset}`);
  });

  // Tenta ler o conteúdo do primeiro arquivo de texto mapeado
  const target = textFiles[0];
  console.log(`\nTestando leitura do arquivo "${target.name}" no offset ${target.offset} (tamanho ${target.size})...`);
  
  const fd2 = fs.openSync(pakPath, 'r');
  const sizeNum = Number(target.size);
  const offsetNum = Number(target.offset);
  const fileBuf = Buffer.alloc(sizeNum);
  fs.readSync(fd2, fileBuf, 0, sizeNum, offsetNum);
  fs.closeSync(fd2);

  console.log('Conteúdo em Hex (primeiros 100 bytes):', fileBuf.toString('hex').slice(0, 200));
  console.log('Conteúdo em ASCII (primeiros 200 caracteres):');
  console.log(fileBuf.toString('ascii').replace(/[^ -~]/g, '.').slice(0, 200));
}

fs.closeSync(fd);
