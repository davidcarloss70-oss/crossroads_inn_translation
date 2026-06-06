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
const elements = headerBuf.readUInt16BE(18); // Assumindo elements no offset 18

console.log('--- CABEÇALHO DEDUZIDO ---');
console.log(`Magic: "${magic}"`);
console.log(`Version: ${ver}`);
console.log(`Elements (Count): ${elements}`);

// 2. Ler as strings consecutivas
console.log('\nLendo strings da tabela de nomes...');
const names = [];
const nameOffsets = []; // Mapeia o índice do caractere de início de cada string
let currentByteOffset = 20;

const tempBuf = Buffer.alloc(2);

for (let i = 0; i < elements; i++) {
  const charOffset = (currentByteOffset - 20) / 2;
  nameOffsets.push(charOffset);

  let str = '';
  while (true) {
    fs.readSync(fd, tempBuf, 0, 2, currentByteOffset);
    const charCode = tempBuf.readUInt16BE(0);
    currentByteOffset += 2;
    if (charCode === 0) break;
    str += String.fromCharCode(charCode);
  }
  names.push(str);
}

console.log(`Lidas ${names.length} strings. Offset final da tabela de nomes: ${currentByteOffset}`);

// 3. A partir do currentByteOffset, lemos a tabela de metadados
console.log('\nLendo tabela de metadados dos arquivos...');
const entrySize = 36; // Tamanho de entrada do QuickBMS
const metaBuf = Buffer.alloc(elements * entrySize);
fs.readSync(fd, metaBuf, 0, elements * entrySize, currentByteOffset);

const files = [];
for (let i = 0; i < elements; i++) {
  const byteOff = i * entrySize;
  const nameOff = metaBuf.readUInt32BE(byteOff);
  const prevEntry = metaBuf.readInt32BE(byteOff + 4);
  const nextEntry = metaBuf.readInt32BE(byteOff + 8);
  const subEntries = metaBuf.readUInt32BE(byteOff + 12);
  const offset = metaBuf.readUInt32BE(byteOff + 16);
  const size = metaBuf.readUInt32BE(byteOff + 20);
  const dummy5 = metaBuf.readUInt32BE(byteOff + 24);
  const dummy6 = metaBuf.readUInt32BE(byteOff + 28);
  const year = metaBuf.readUInt32BE(byteOff + 32);

  // Encontrar a string pelo nameOff (que é o caractere offset)
  // Vamos buscar no array nameOffsets o índice
  const nameIdx = nameOffsets.indexOf(nameOff);
  const fileName = nameIdx !== -1 ? names[nameIdx] : `UNKNOWN_OFFSET_${nameOff}`;

  files.push({
    index: i,
    name: fileName,
    nameOff,
    prevEntry,
    nextEntry,
    subEntries,
    offset,
    size,
    year
  });
}

fs.closeSync(fd);

console.log('\n--- PRIMEIROS 30 ARQUIVOS MAPEADOS ---');
for (let i = 0; i < Math.min(files.length, 30); i++) {
  const f = files[i];
  console.log(`File #${f.index}: "${f.name}" (offset: ${f.offset}, size: ${f.size})`);
}

// Buscar por arquivos com extensão _txt ou txt
console.log('\n--- BUSCANDO ARQUIVOS DE TEXTO PARA TESTE ---');
const txtFiles = files.filter(f => f.name.endsWith('_txt') || f.name.includes('txt') || f.size < 50000 && f.size > 10);
console.log(`Encontrados ${txtFiles.length} arquivos pequenos/texto.`);

// Vamos imprimir os 10 primeiros arquivos de texto
console.log(txtFiles.slice(0, 10));

// Tenta ler o conteúdo do primeiro arquivo de texto para verificar se o offset e size estão corretos
if (txtFiles.length > 0) {
  const target = txtFiles[0];
  console.log(`\nTestando leitura do arquivo "${target.name}" no offset ${target.offset} (tamanho ${target.size})...`);
  
  const fd2 = fs.openSync(pakPath, 'r');
  const fileBuf = Buffer.alloc(target.size);
  fs.readSync(fd2, fileBuf, 0, target.size, target.offset);
  fs.closeSync(fd2);

  console.log('Conteúdo em Hex:', fileBuf.toString('hex').slice(0, 100));
  console.log('Conteúdo em ASCII:', fileBuf.toString('ascii').replace(/[^ -~]/g, '.').slice(0, 200));
}
