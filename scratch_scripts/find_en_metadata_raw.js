const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

// Tamanho da tabela de metadados (vamos ler os primeiros 4 MB do PAK)
const readSize = 4000000;
const buf = Buffer.alloc(readSize);
fs.readSync(fd, buf, 0, readSize, 0);
fs.closeSync(fd);

// Os offsets de início estimados de cada idioma:
const langs = [
  { name: 'Francês (FR)', offset: 1306911987 },
  { name: 'Polonês (PL)', offset: 1561355626 },
  { name: 'Inglês (EN)', offset: 2567885339 },
  { name: 'Alemão (DE)', offset: 3525386827 },
  { name: 'Espanhol (ES)', offset: 3740052576 },
  { name: 'Russo (RU)', offset: 3787561079 }
];

console.log('Buscando as representações em bytes (UInt64 LE) dos offsets na tabela de metadados...');

langs.forEach(l => {
  // Criar buffer UInt64 LE para o offset
  const searchBuf = Buffer.alloc(8);
  searchBuf.writeBigUInt64LE(BigInt(l.offset));
  
  // Buscar no buffer de cabeçalho
  let idx = buf.indexOf(searchBuf);
  if (idx !== -1) {
    console.log(`[+] Encontrado offset de ${l.name} (${l.offset} / 0x${l.offset.toString(16)}) no byte do PAK: ${idx} (0x${idx.toString(16)})`);
    
    // Se a tabela de metadados começa no offset 1.320.859:
    const metaStart = 1320859;
    const relToMeta = idx - metaStart;
    const entryIdx = Math.floor(relToMeta / 48);
    const entryByteOff = relToMeta % 48;
    
    console.log(`  - Posição relativa à tabela de metadados: ${relToMeta} bytes`);
    console.log(`  - Índice da entrada estimado: #${entryIdx} (byte offset na entrada: ${entryByteOff})`);
  } else {
    // Tentar buscar apenas os 4 bytes menos significativos
    const searchBuf32 = Buffer.alloc(4);
    searchBuf32.writeUInt32LE(l.offset);
    idx = buf.indexOf(searchBuf32);
    if (idx !== -1) {
      console.log(`[?] Encontrados apenas 32-bits LE de ${l.name} (${l.offset}) no byte do PAK: ${idx} (0x${idx.toString(16)})`);
    } else {
      console.log(`[-] Offset de ${l.name} (${l.offset}) NÃO encontrado nos metadados.`);
    }
  }
});
