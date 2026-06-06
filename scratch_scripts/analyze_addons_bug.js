const fs = require('fs');
const path = require('path');

const files = [
  {
    name: 'mes_all.mes',
    orig: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all.mes.orig',
    comp: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all.mes'
  },
  {
    name: 'mes_all2.mes',
    orig: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all2.mes.orig',
    comp: 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all2.mes'
  }
];

function decodeText(words) {
  let text = '';
  for (const w of words) {
    if (w === 0x0000) {
      text += ' ';
    } else if (w >= 0xff00) {
      text += `[C_${w.toString(16)}]`;
    } else {
      text += String.fromCharCode(w + 0x20);
    }
  }
  return text;
}

function getDecodedLines(fd, uniqueOffsets, fileOffset) {
  if (fileOffset === 0) return [];
  const idx = uniqueOffsets.indexOf(fileOffset);
  const endOffset = uniqueOffsets[idx + 1];
  const size = endOffset - fileOffset;
  if (size <= 0) return [];
  
  const buf = Buffer.alloc(size);
  fs.readSync(fd, buf, 0, size, fileOffset);
  
  const words = [];
  for (let j = 0; j < buf.length; j += 2) {
    words.push(buf.readUInt16LE(j));
  }
  
  const lines = [];
  let k = 0;
  while (k < words.length) {
    if (k + 3 > words.length) break;
    k += 3;
    let firstBlock = true;
    while (k < words.length) {
      const w = words[k];
      if (w === 0xffff) {
        k++;
        break;
      }
      if (firstBlock) {
        const len = words[k + 1];
        lines.push(decodeText(words.slice(k + 2, k + 2 + len)));
        k += 2 + len;
        firstBlock = false;
      } else if (w === 0xfffe) {
        const len = words[k + 1];
        lines.push(decodeText(words.slice(k + 2, k + 2 + len)));
        k += 2 + len;
      } else if (w === 0xfff2) {
        const len = words[k + 2];
        lines.push(decodeText(words.slice(k + 3, k + 3 + len)));
        k += 3 + len;
      } else {
        k++;
      }
    }
  }
  return lines;
}

for (const f of files) {
  console.log(`\n========================================`);
  console.log(`Analyzing file: ${f.name}`);
  if (!fs.existsSync(f.orig) || !fs.existsSync(f.comp)) {
    console.log(`Original or Compiled file not found for ${f.name}`);
    continue;
  }
  
  // Read original
  const fdOrig = fs.openSync(f.orig, 'r');
  const headerOrig = Buffer.alloc(12);
  fs.readSync(fdOrig, headerOrig, 0, 12, 0);
  const countOrig = headerOrig.readUInt32LE(8);
  const offsetBufOrig = Buffer.alloc(4 * countOrig);
  fs.readSync(fdOrig, offsetBufOrig, 0, 4 * countOrig, 12);
  
  const origOffsets = [];
  for (let i = 0; i < countOrig; i++) {
    origOffsets.push(offsetBufOrig.readUInt32LE(i * 4));
  }
  const uniqueOrig = Array.from(new Set(origOffsets.filter(o => o > 0))).sort((a, b) => a - b);
  uniqueOrig.push(fs.statSync(f.orig).size);
  
  // Read compiled
  const fdComp = fs.openSync(f.comp, 'r');
  const headerComp = Buffer.alloc(12);
  fs.readSync(fdComp, headerComp, 0, 12, 0);
  const countComp = headerComp.readUInt32LE(8);
  const offsetBufComp = Buffer.alloc(4 * countComp);
  fs.readSync(fdComp, offsetBufComp, 0, 4 * countComp, 12);
  
  const compOffsets = [];
  for (let i = 0; i < countComp; i++) {
    compOffsets.push(offsetBufComp.readUInt32LE(i * 4));
  }
  const uniqueComp = Array.from(new Set(compOffsets.filter(o => o > 0))).sort((a, b) => a - b);
  uniqueComp.push(fs.statSync(f.comp).size);
  
  // Find interesting things in original
  console.log(`Searching original offsets for interesting content...`);
  const matches = [];
  for (const offset of uniqueOrig.slice(0, -1)) {
    const lines = getDecodedLines(fdOrig, uniqueOrig, offset);
    
    const hasEmily = lines.some(l => l.toLowerCase().includes('emily'));
    const hasClever = lines.some(l => l.toLowerCase().includes('clever') || l.toLowerCase().includes('smart'));
    
    if (hasEmily || hasClever) {
      matches.push({ offset, lines });
    }
  }
  
  // Map original to compiled and print
  console.log(`Found ${matches.length} matches in original. Mapping to compiled...`);
  for (const m of matches) {
    // Find all entry indexes pointing to this original offset
    const entryIndices = [];
    for (let i = 0; i < countOrig; i++) {
      if (origOffsets[i] === m.offset) {
        entryIndices.push(i);
      }
    }
    
    console.log(`\nOriginal Offset: ${m.offset} | Content: ${JSON.stringify(m.lines)}`);
    console.log(`  Referenced by Entry Indices: ${entryIndices.slice(0, 5).join(', ')}${entryIndices.length > 5 ? '... (total ' + entryIndices.length + ')' : ''}`);
    
    if (entryIndices.length > 0) {
      const idx = entryIndices[0];
      const newOffset = compOffsets[idx];
      const compLines = getDecodedLines(fdComp, uniqueComp, newOffset);
      console.log(`  Mapped to Compiled Offset: ${newOffset} | Content: ${JSON.stringify(compLines)}`);
    }
  }
  
  fs.closeSync(fdOrig);
  fs.closeSync(fdComp);
}
