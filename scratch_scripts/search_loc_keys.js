const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak não encontrado!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const stat = fs.statSync(pakPath);
const fileSize = stat.size;

console.log(`Tamanho do Project.pak: ${fileSize} bytes (~ ${(fileSize / 1024 / 1024 / 1024).toFixed(2)} GB)`);

const searchStr = 'actionBedRest=';
const searchBuf = Buffer.from(searchStr, 'utf8');

// Ler o arquivo em blocos de 16 MB com overlap de searchStr.length para não perder correspondências nas bordas
const chunkSize = 16 * 1024 * 1024; // 16 MB
const buffer = Buffer.alloc(chunkSize + searchStr.length);
let offset = 0;

console.log(`Buscando por "${searchStr}" no Project.pak de forma sequencial...`);
const matches = [];

while (offset < fileSize) {
  const bytesToRead = Math.min(chunkSize + searchStr.length, fileSize - offset);
  fs.readSync(fd, buffer, 0, bytesToRead, offset);

  // Buscar no buffer
  const sliceBuf = buffer.slice(0, bytesToRead);
  let idx = sliceBuf.indexOf(searchBuf);
  while (idx !== -1) {
    const absOff = offset + idx;
    console.log(`[+] Encontrado no offset absoluto: ${absOff} (0x${absOff.toString(16)})`);
    matches.push(absOff);
    idx = sliceBuf.indexOf(searchBuf, idx + 1);
  }

  offset += chunkSize;
  // Exibir progresso a cada 1 GB
  if (offset % (1024 * 1024 * 1024) === 0) {
    console.log(`Progresso: ${(offset / 1024 / 1024 / 1024).toFixed(0)} GB processados...`);
  }
}

fs.closeSync(fd);
console.log(`Busca concluída. Total de ocorrências: ${matches.length}`);

if (matches.length > 0) {
  // Ler os metadados para encontrar quais arquivos possuem esses offsets
  const jsonPath = 'pak_mapped_files_correct.json';
  if (fs.existsSync(jsonPath)) {
    const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    console.log('\nMapeando offsets encontrados para entradas do PAK...');
    
    matches.forEach(absOff => {
      // Procurar a entrada de metadados cujo offset <= absOff e offset + size > absOff
      const matchedFile = files.find(f => {
        const off = BigInt(f.offset);
        const sz = BigInt(f.size);
        return off > 0n && BigInt(absOff) >= off && BigInt(absOff) < (off + sz);
      });

      if (matchedFile) {
        console.log(`Offset ${absOff} pertence ao Arquivo #${matchedFile.index}: Name="${matchedFile.name}" | Size=${matchedFile.size} | Offset=${matchedFile.offset}`);
      } else {
        console.log(`Offset ${absOff} não corresponde a nenhuma entrada mapeada no JSON.`);
      }
    });
  }
}
