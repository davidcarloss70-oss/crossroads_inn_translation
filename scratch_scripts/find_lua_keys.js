const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const block1Offset = 2567885632;
const block1Limit = 506216;

const block2Offset = 3753182381;
const block2Limit = 513571;

function findInBlock(offset, limit, name) {
  const fd = fs.openSync(originalPak, 'r');
  const buf = Buffer.alloc(limit);
  fs.readSync(fd, buf, 0, limit, offset);
  fs.closeSync(fd);
  
  const text = buf.toString('utf8');
  const lines = text.split('\n');
  let currentSection = 'default';
  
  lines.forEach((line, idx) => {
    const secMatch = line.match(/^([a-zA-Z0-9_]+)=$/);
    if (secMatch) {
      currentSection = secMatch[1];
    }
    if (line.includes('wantedItem') || line.includes('replaceTextToKey') || line.includes('StartReplacingText')) {
      console.log(`[Bloco ${name}] Linha ${idx + 1} em Seção [${currentSection}]:`);
      console.log(`  Conteúdo: ${line.trim().substring(0, 150)}`);
    }
  });
}

findInBlock(block1Offset, block1Limit, '1');
findInBlock(block2Offset, block2Limit, '2');
