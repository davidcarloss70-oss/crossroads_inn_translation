const fs = require('fs');
const path = require('path');

const targetOffset = 114444;

function verifyFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.log(`${filePath} not found!`);
    return;
  }
  const fd = fs.openSync(filePath, 'r');
  
  // Read header
  const header = Buffer.alloc(12);
  fs.readSync(fd, header, 0, 12, 0);
  const entryCount = header.readUInt32LE(8);
  
  // Read offset table to find where this offset lands
  const offsetBuf = Buffer.alloc(4 * entryCount);
  fs.readSync(fd, offsetBuf, 0, 4 * entryCount, 12);
  
  const offsets = [];
  for (let i = 0; i < entryCount; i++) {
    offsets.push(offsetBuf.readUInt32LE(i * 4));
  }
  
  // Find which entry points to targetOffset in the original file
  const origFile = filePath + '.orig';
  if (!fs.existsSync(origFile)) {
    console.log(`Original backup file ${origFile} not found!`);
    fs.closeSync(fd);
    return;
  }
  const fdOrig = fs.openSync(origFile, 'r');
  const headerOrig = Buffer.alloc(12);
  fs.readSync(fdOrig, headerOrig, 0, 12, 0);
  const entryCountOrig = headerOrig.readUInt32LE(8);
  const offsetBufOrig = Buffer.alloc(4 * entryCountOrig);
  fs.readSync(fdOrig, offsetBufOrig, 0, 4 * entryCountOrig, 12);
  
  let entryIndex = -1;
  for (let i = 0; i < entryCountOrig; i++) {
    if (offsetBufOrig.readUInt32LE(i * 4) === targetOffset) {
      entryIndex = i;
      break;
    }
  }
  fs.closeSync(fdOrig);
  
  if (entryIndex === -1) {
    console.log(`Could not find original offset ${targetOffset} in ${origFile}`);
    fs.closeSync(fd);
    return;
  }
  
  // Now get the offset for entryIndex in the file we are verifying
  const fileOffset = offsetBuf.readUInt32LE(entryIndex * 4);
  console.log(`File: ${filePath} - EntryIndex: ${entryIndex} points to offset ${fileOffset}`);
  
  if (fileOffset === 0) {
    console.log(`Offset is 0 (null entry) in ${filePath}`);
    fs.closeSync(fd);
    return;
  }
  
  // Let's read from fileOffset onwards
  const uniqueOffsets = Array.from(new Set(offsets.filter(o => o > 0))).sort((a, b) => a - b);
  const stats = fs.statSync(filePath);
  uniqueOffsets.push(stats.size);
  
  const idx = uniqueOffsets.indexOf(fileOffset);
  const endOffset = uniqueOffsets[idx + 1];
  const size = endOffset - fileOffset;
  
  const buf = Buffer.alloc(size);
  fs.readSync(fd, buf, 0, size, fileOffset);
  fs.closeSync(fd);
  
  // Decode words
  const words = [];
  for (let j = 0; j < buf.length; j += 2) {
    words.push(buf.readUInt16LE(j));
  }
  
  // Decode text words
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
  
  const lines = [];
  let k = 0;
  while (k < words.length) {
    if (k + 3 > words.length) break;
    k += 3; // skip meta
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
  
  console.log(`Lines decoded:`, JSON.stringify(lines));
}

console.log('--- Verification ---');
verifyFile('C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all.mes');
verifyFile('C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all2.mes');
