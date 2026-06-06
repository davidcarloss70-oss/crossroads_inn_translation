const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const block1Offset = 2567885632;
const block1Limit = 506216;

const block2Offset = 3753182381;
const block2Limit = 513571;

function analyze(offset, limit, name) {
  const fd = fs.openSync(originalPak, 'r');
  const buf = Buffer.alloc(limit);
  fs.readSync(fd, buf, 0, limit, offset);
  fs.closeSync(fd);
  
  const text = buf.toString('utf8');
  const lines = text.split('\n');
  const sections = {};
  let currentSection = 'default';
  
  lines.forEach(line => {
    const secMatch = line.match(/^([a-zA-Z0-9_]+)=$/);
    if (secMatch) {
      currentSection = secMatch[1];
    }
    const keyMatch = line.match(/^\s*([^=]+)=/);
    if (keyMatch && !line.trim().startsWith('{') && !line.trim().startsWith('}')) {
      const key = keyMatch[1].trim();
      if (!sections[currentSection]) {
        sections[currentSection] = new Set();
      }
      sections[currentSection].add(key);
    }
  });
  
  console.log(`=== Análise do Bloco ${name} ===`);
  for (const [sec, keys] of Object.entries(sections)) {
    console.log(`Seção: ${sec} (${keys.size} chaves)`);
    const arr = [...keys];
    console.log(`  Exemplo de chaves: ${arr.slice(0, 10).join(', ')}`);
  }
}

analyze(block1Offset, block1Limit, '1');
analyze(block2Offset, block2Limit, '2');
