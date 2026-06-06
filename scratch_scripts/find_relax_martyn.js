const fs = require('fs');
const path = require('path');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const offsetsPath = path.join(__dirname, 'dialogue_offsets.json');

const { Dialogue0: rawOffsets } = JSON.parse(fs.readFileSync(offsetsPath, 'utf8'));
const offsets = [...rawOffsets].sort((a, b) => a - b);
const fd = fs.openSync(pakPath, 'r');

console.log('Varrendo todos os offsets originais ordenados sem limite de tamanho...');

for (let idx = 0; idx < offsets.length; idx++) {
  const offset = offsets[idx];
  const nextOffset = (idx < offsets.length - 1) ? offsets[idx + 1] : offset + 150000;
  const size = Math.min(250000, nextOffset - offset);
  
  if (size <= 0) continue;
  
  const buf = Buffer.alloc(size);
  try {
    fs.readSync(fd, buf, 0, size, offset);
  } catch (e) {
    continue;
  }
  
  const text = buf.toString('utf8');
  if (text.includes('Relax') || text.includes('Martyn')) {
    let pos = 0;
    while (true) {
      const relaxIdx = text.indexOf('Relax', pos);
      if (relaxIdx === -1) break;
      
      const start = Math.max(0, relaxIdx - 50);
      const end = Math.min(text.length, relaxIdx + 100);
      console.log(`[Offset ${offset}] Encontrado 'Relax' no offset relativo ${relaxIdx}:`);
      console.log(`  Snippet: ${JSON.stringify(text.substring(start, end))}`);
      pos = relaxIdx + 1;
    }
  }
}

fs.closeSync(fd);
console.log('Fim da busca.');
