const fs = require('fs');
const path = require('path');

const originalPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all2.mes.orig';
const jsonPath = path.join(__dirname, 'mes_strings2.json');
const cachePath = path.join(__dirname, 'mes_translation_cache.json');

const stringsData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const translationCache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

const fdIn = fs.openSync(originalPath, 'r');
const header = Buffer.alloc(12);
fs.readSync(fdIn, header, 0, 12, 0);
const entryCount = header.readUInt32LE(8);
const offsetBuf = Buffer.alloc(4 * entryCount);
fs.readSync(fdIn, offsetBuf, 0, 4 * entryCount, 12);
fs.closeSync(fdIn);

const originalOffsets = [];
for (let i = 0; i < entryCount; i++) {
  originalOffsets.push(offsetBuf.readUInt32LE(i * 4));
}

const stats = fs.statSync(originalPath);
const fileLength = stats.size;
const uniqueOffsets = Array.from(new Set(originalOffsets.filter(o => o > 0))).sort((a, b) => a - b);
uniqueOffsets.push(fileLength);

function encodeText(text) {
  const words = [];
  let i = 0;
  while (i < text.length) {
    if (text.startsWith('[C_', i)) {
      const closeIdx = text.indexOf(']', i);
      if (closeIdx !== -1) {
        const hex = text.substring(i + 3, closeIdx);
        words.push(parseInt(hex, 16));
        i = closeIdx + 1;
        continue;
      }
    }
    if (text[i] === ' ') {
      words.push(0x0000);
    } else {
      words.push(text.charCodeAt(i) - 0x20);
    }
    i++;
  }
  return words;
}

const rebuiltBuffers = {};
const fdRead = fs.openSync(originalPath, 'r');

for (let i = 0; i < uniqueOffsets.length - 1; i++) {
  const start = uniqueOffsets[i];
  const end = uniqueOffsets[i+1];
  const size = end - start;
  
  if (size <= 0) {
    rebuiltBuffers[start] = Buffer.alloc(0);
    continue;
  }
  
  const buf = Buffer.alloc(size);
  fs.readSync(fdRead, buf, 0, size, start);
  
  const words = [];
  for (let j = 0; j < buf.length; j += 2) {
    words.push(buf.readUInt16LE(j));
  }
  
  const newWords = [];
  let idx = 0;
  const originalLines = stringsData[start] || [];
  const translatedLines = originalLines.map(line => {
    return translationCache[line] !== undefined ? translationCache[line] : line;
  });
  let lineIdx = 0;
  
  while (idx < words.length) {
    if (idx + 3 > words.length) {
      newWords.push(...words.slice(idx));
      break;
    }
    newWords.push(words[idx], words[idx+1], words[idx+2]);
    idx += 3;
    
    let firstBlock = true;
    while (idx < words.length) {
      const w = words[idx];
      if (w === 0xffff) {
        newWords.push(0xffff);
        idx++;
        break;
      }
      
      if (firstBlock) {
        if (idx + 2 > words.length) break;
        const speaker = words[idx];
        const len = words[idx + 1];
        
        const newText = translatedLines[lineIdx] !== undefined ? translatedLines[lineIdx] : null;
        lineIdx++;
        
        if (newText !== null) {
          const textWords = encodeText(newText);
          newWords.push(speaker);
          newWords.push(textWords.length);
          newWords.push(...textWords);
        } else {
          newWords.push(speaker);
          newWords.push(len);
          newWords.push(...words.slice(idx + 2, idx + 2 + len));
        }
        idx += 2 + len;
        firstBlock = false;
      } else if (w === 0xfffe) {
        if (idx + 2 > words.length) break;
        const len = words[idx + 1];
        
        const newText = translatedLines[lineIdx] !== undefined ? translatedLines[lineIdx] : null;
        lineIdx++;
        
        if (newText !== null) {
          const textWords = encodeText(newText);
          newWords.push(0xfffe);
          newWords.push(textWords.length);
          newWords.push(...textWords);
        } else {
          newWords.push(0xfffe);
          newWords.push(len);
          newWords.push(...words.slice(idx + 2, idx + 2 + len));
        }
        idx += 2 + len;
      } else if (w === 0xfff2) {
        if (idx + 3 > words.length) break;
        const speaker = words[idx + 1];
        const len = words[idx + 2];
        
        const newText = translatedLines[lineIdx] !== undefined ? translatedLines[lineIdx] : null;
        lineIdx++;
        
        if (newText !== null) {
          const textWords = encodeText(newText);
          newWords.push(0xfff2);
          newWords.push(speaker);
          newWords.push(textWords.length);
          newWords.push(...textWords);
        } else {
          newWords.push(0xfff2);
          newWords.push(speaker);
          newWords.push(len);
          newWords.push(...words.slice(idx + 3, idx + 3 + len));
        }
        idx += 3 + len;
      } else {
        newWords.push(w);
        idx++;
      }
    }
  }
  
  const entryBuf = Buffer.alloc(newWords.length * 2);
  for (let j = 0; j < newWords.length; j++) {
    entryBuf.writeUInt16LE(newWords[j], j * 2);
  }
  rebuiltBuffers[start] = entryBuf;
}
fs.closeSync(fdRead);

// Calculate offsets
const offsetTableSize = 4 * entryCount;
const newOffsetsMap = { 0: 0 };
let currentOffset = 12 + offsetTableSize;

for (let i = 0; i < uniqueOffsets.length - 1; i++) {
  const start = uniqueOffsets[i];
  const buf = rebuiltBuffers[start];
  newOffsetsMap[start] = currentOffset;
  currentOffset += buf.length;
}

console.log(`newOffsetsMap[499730] = ${newOffsetsMap[499730]}`);
console.log(`rebuiltBuffers[499730] length = ${rebuiltBuffers[499730].length}`);

// Let's decode rebuiltBuffers[499730] directly
const decodedLines = [];
const buf499730 = rebuiltBuffers[499730];
const rWords = [];
for (let j = 0; j < buf499730.length; j += 2) {
  rWords.push(buf499730.readUInt16LE(j));
}

let k = 0;
while (k < rWords.length) {
  if (k + 3 > rWords.length) break;
  k += 3;
  let firstBlock = true;
  while (k < rWords.length) {
    const w = rWords[k];
    if (w === 0xffff) {
      k++;
      break;
    }
    if (firstBlock) {
      const len = rWords[k + 1];
      let text = '';
      for (const cw of rWords.slice(k + 2, k + 2 + len)) {
        text += cw === 0 ? ' ' : String.fromCharCode(cw + 0x20);
      }
      decodedLines.push(text);
      k += 2 + len;
      firstBlock = false;
    } else if (w === 0xfffe) {
      const len = rWords[k + 1];
      let text = '';
      for (const cw of rWords.slice(k + 2, k + 2 + len)) {
        text += cw === 0 ? ' ' : String.fromCharCode(cw + 0x20);
      }
      decodedLines.push(text);
      k += 2 + len;
    }
  }
}
console.log('Directly decoded rebuiltBuffers[499730]:', decodedLines);
