const fs = require('fs');
const path = require('path');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const offsetsPath = path.join(__dirname, 'dialogue_offsets.json');

if (!fs.existsSync(offsetsPath)) {
  console.error('dialogue_offsets.json não encontrado!');
  process.exit(1);
}

const { Dialogue0: rawOffsets } = JSON.parse(fs.readFileSync(offsetsPath, 'utf8'));
const fd = fs.openSync(pakPath, 'r');

console.log(`Buscando textos nos ${rawOffsets.length} offsets brutos do PAK...`);

rawOffsets.forEach(offset => {
  const readSize = 30000;
  const buf = Buffer.alloc(readSize);
  try {
    fs.readSync(fd, buf, 0, readSize, Math.max(0, offset - 100));
  } catch (e) {
    return;
  }
  
  const textStr = buf.toString('utf8');
  
  if (textStr.includes('Relax, Martyn') || textStr.includes("I'm on it! Any") || textStr.includes('Relax') || textStr.includes('Martyn')) {
    console.log(`\n[Offset ${offset}] Encontrado texto correspondente!`);
    
    // Vamos procurar ocorrências
    let pos = 0;
    while (true) {
      const idx = textStr.indexOf('Martyn', pos);
      if (idx === -1) break;
      
      const start = Math.max(0, idx - 100);
      const end = Math.min(textStr.length, idx + 100);
      console.log(`  Ocorrência em offset relativo ${idx}:`);
      console.log(`  Snippet: ${JSON.stringify(textStr.substring(start, end))}`);
      pos = idx + 1;
    }
    
    while (true) {
      const idx = textStr.indexOf("I'm on it", pos);
      if (idx === -1) break;
      
      const start = Math.max(0, idx - 100);
      const end = Math.min(textStr.length, idx + 100);
      console.log(`  Ocorrência de 'I'm on it' em offset relativo ${idx}:`);
      console.log(`  Snippet: ${JSON.stringify(textStr.substring(start, end))}`);
      pos = idx + 1;
    }
  }
});

fs.closeSync(fd);
console.log('\nVarredura concluída.');
