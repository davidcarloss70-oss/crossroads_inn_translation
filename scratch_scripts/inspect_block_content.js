const fs = require('fs');

const originalPak = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const block1Offset = 2567885632;
const block1Limit = 506216;

const block2Offset = 3753182381;
const block2Limit = 513571;

function inspectBlock(offset, limit, name) {
  const fd = fs.openSync(originalPak, 'r');
  const buf = Buffer.alloc(limit);
  fs.readSync(fd, buf, 0, limit, offset);
  fs.closeSync(fd);
  
  const text = buf.toString('utf8');
  const lines = text.split('\n');
  
  console.log(`\n=== Primeiras 100 linhas do Bloco ${name} ===`);
  for (let i = 0; i < Math.min(100, lines.length); i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
}

inspectBlock(block1Offset, block1Limit, '1');
inspectBlock(block2Offset, block2Limit, '2');
