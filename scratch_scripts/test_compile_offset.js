const fs = require('fs');
const path = require('path');

const originalPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Deadly Premonition\\\\updata_eu\\\\_us\\\\message\\\\output\\\\mes_all.mes.orig';
const jsonPath = path.join(__dirname, 'mes_strings.json');
const cachePath = path.join(__dirname, 'mes_translation_cache.json');

const stringsData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const translationCache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

const start = 2194702;

// Let's get unique offsets from original to know the size
const fdIn = fs.openSync(originalPath, 'r');
const header = Buffer.alloc(12);
fs.readSync(fdIn, header, 0, 12, 0);
const entryCount = header.readUInt32LE(8);
const offsetBuf = Buffer.alloc(4 * entryCount);
fs.readSync(fdIn, offsetBuf, 0, 4 * entryCount, 12);

const originalOffsets = [];
for (let i = 0; i < entryCount; i++) {
  originalOffsets.push(offsetBuf.readUInt32LE(i * 4));
}

const uniqueOffsets = Array.from(new Set(originalOffsets.filter(o => o > 0))).sort((a, b) => a - b);
uniqueOffsets.push(fs.statSync(originalPath).size);
fs.closeSync(fdIn);

const idx = uniqueOffsets.indexOf(start);
const end = uniqueOffsets[idx+1];
const size = end - start;

console.log(`Original offset block details for ${start}:`);
console.log(`  Size: ${size} bytes`);

const fdRead = fs.openSync(originalPath, 'r');
const buf = Buffer.alloc(size);
fs.readSync(fdRead, buf, 0, size, start);
fs.closeSync(fdRead);

// Original words
const words = [];
for (let j = 0; j < buf.length; j += 2) {
  words.push(buf.readUInt16LE(j));
}

console.log(`  Original words length: ${words.length}`);
console.log(`  Original words (hex):`, words.map(w => w.toString(16)).join(' '));

const originalLines = stringsData[start] || [];
console.log(`  Original lines from JSON:`, JSON.stringify(originalLines));

const translatedLines = originalLines.map(line => {
  return translationCache[line] !== undefined ? translationCache[line] : line;
});
console.log(`  Translated lines from cache:`, JSON.stringify(translatedLines));

// Let's simulate the compilation logic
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

const newWords = [];
let wordIdx = 0;
let lineIdx = 0;

while (wordIdx < words.length) {
  if (wordIdx + 3 > words.length) {
    newWords.push(...words.slice(wordIdx));
    break;
  }
  newWords.push(words[wordIdx], words[wordIdx+1], words[wordIdx+2]);
  wordIdx += 3;
  
  let firstBlock = true;
  while (wordIdx < words.length) {
    const w = words[wordIdx];
    if (w === 0xffff) {
      newWords.push(0xffff);
      wordIdx++;
      break;
    }
    
    if (firstBlock) {
      if (wordIdx + 2 > words.length) break;
      const speaker = words[wordIdx];
      const len = words[wordIdx + 1];
      
      const newText = translatedLines[lineIdx] !== undefined ? translatedLines[lineIdx] : null;
      console.log(`    [FirstBlock] Processing line index ${lineIdx}. Original len: ${len}. New text: "${newText}"`);
      lineIdx++;
      
      if (newText !== null) {
        const textWords = encodeText(newText);
        newWords.push(speaker);
        newWords.push(textWords.length);
        newWords.push(...textWords);
      } else {
        newWords.push(speaker);
        newWords.push(len);
        newWords.push(...words.slice(wordIdx + 2, wordIdx + 2 + len));
      }
      wordIdx += 2 + len;
      firstBlock = false;
    } else if (w === 0xfffe) {
      if (wordIdx + 2 > words.length) break;
      const len = words[wordIdx + 1];
      
      const newText = translatedLines[lineIdx] !== undefined ? translatedLines[lineIdx] : null;
      console.log(`    [0xfffe] Processing line index ${lineIdx}. Original len: ${len}. New text: "${newText}"`);
      lineIdx++;
      
      if (newText !== null) {
        const textWords = encodeText(newText);
        newWords.push(0xfffe);
        newWords.push(textWords.length);
        newWords.push(...textWords);
      } else {
        newWords.push(0xfffe);
        newWords.push(len);
        newWords.push(...words.slice(wordIdx + 2, wordIdx + 2 + len));
      }
      wordIdx += 2 + len;
    } else if (w === 0xfff2) {
      if (wordIdx + 3 > words.length) break;
      const speaker = words[wordIdx + 1];
      const len = words[wordIdx + 2];
      
      const newText = translatedLines[lineIdx] !== undefined ? translatedLines[lineIdx] : null;
      console.log(`    [0xfff2] Processing line index ${lineIdx}. Original len: ${len}. New text: "${newText}"`);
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
        newWords.push(...words.slice(wordIdx + 3, wordIdx + 3 + len));
      }
      wordIdx += 3 + len;
    } else {
      newWords.push(w);
      wordIdx++;
    }
  }
}

console.log(`  Rebuilt words (hex):`, newWords.map(w => w.toString(16)).join(' '));

// Let's decode rebuilt words to verify
function decodeWords(wArr) {
  let text = '';
  for (const w of wArr) {
    if (w === 0x0000) text += ' ';
    else if (w >= 0xff00) text += `[C_${w.toString(16)}]`;
    else text += String.fromCharCode(w + 0x20);
  }
  return text;
}
console.log(`  Decoded rebuilt context: "${decodeWords(newWords)}"`);
