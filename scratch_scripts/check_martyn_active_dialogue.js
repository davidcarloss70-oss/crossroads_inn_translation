const fs = require('fs');
const path = require('path');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const offsetsPath = path.join(__dirname, 'dialogue_offsets.json');

const { Dialogue0: rawOffsets } = JSON.parse(fs.readFileSync(offsetsPath, 'utf8'));
const offsets = [...rawOffsets].sort((a, b) => a - b);
const fd = fs.openSync(pakPath, 'r');

console.log('Buscando #end e #fim nos offsets modificados do PAK ativo...');

offsets.forEach(offset => {
  const readSize = 250000;
  const buf = Buffer.alloc(readSize);
  try {
    fs.readSync(fd, buf, 0, readSize, offset);
  } catch (e) {
    return;
  }
  
  const text = buf.toString('utf8');
  if (text.includes('#fim') || text.includes('#end')) {
    console.log(`\n[Offset ${offset}] Encontrado termo correspondente!`);
    
    // Buscar ocorrências de #fim
    let pos = 0;
    while (true) {
      const idx = text.indexOf('#fim', pos);
      if (idx === -1) break;
      const start = Math.max(0, idx - 80);
      const end = Math.min(text.length, idx + 80);
      console.log(`  Ocorrência de #fim no offset relativo ${idx}:`);
      console.log(`    Snippet: ${JSON.stringify(text.substring(start, end))}`);
      pos = idx + 1;
    }
    
    // Buscar ocorrências de #end
    pos = 0;
    while (true) {
      const idx = text.indexOf('#end', pos);
      if (idx === -1) break;
      const start = Math.max(0, idx - 80);
      const end = Math.min(text.length, idx + 80);
      console.log(`  Ocorrência de #end no offset relativo ${idx}:`);
      console.log(`    Snippet: ${JSON.stringify(text.substring(start, end))}`);
      pos = idx + 1;
    }
  }
});

fs.closeSync(fd);
console.log('\nFim da verificação.');
