const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');

const langs = ['chinese', 'french', 'german', 'polish', 'russian', 'spanish'];

// We want to find all occurrences of these languages
const matches = [];

langs.forEach(lang => {
  let pos = 0;
  const pBuf = Buffer.from(lang, 'ascii');
  while (true) {
    const idx = buf.indexOf(pBuf, pos);
    if (idx === -1) break;
    matches.push({ lang, idx });
    pos = idx + 1;
  }
});

// Sort matches by index
matches.sort((a, b) => a.idx - b.idx);

console.log(`Found ${matches.length} language markers.`);

// For each match, find the next language marker or "dialogue" to see where it ends
for (let i = 0; i < matches.length; i++) {
  const current = matches[i];
  
  // Find where the next string starts. It could be another language, or "dialogue", or "#end"
  let nextIdx = buf.length;
  for (let j = 0; j < matches.length; j++) {
    if (matches[j].idx > current.idx && matches[j].idx < nextIdx) {
      nextIdx = matches[j].idx;
    }
  }
  
  // Check if "dialogue" is closer
  const dIdx = buf.indexOf(Buffer.from('dialogue', 'ascii'), current.idx + current.lang.length);
  if (dIdx !== -1 && dIdx > current.idx && dIdx < nextIdx) {
    nextIdx = dIdx;
  }
  
  // Check if "#end" is closer
  const eIdx = buf.indexOf(Buffer.from('#end', 'ascii'), current.idx + current.lang.length);
  if (eIdx !== -1 && eIdx > current.idx && eIdx < nextIdx) {
    nextIdx = eIdx;
  }
  
  const rawData = buf.slice(current.idx + current.lang.length, nextIdx);
  if (rawData.length < 2) continue;
  
  // Parse VLQ length at start of rawData
  let val = 0;
  let shift = 0;
  let bytesRead = 0;
  while (bytesRead < rawData.length) {
    const b = rawData[bytesRead];
    val |= (b & 0x7f) << shift;
    bytesRead++;
    shift += 7;
    if ((b & 0x80) === 0) break;
  }
  
  // The rest is string data
  const strData = rawData.slice(bytesRead);
  
  // Determine if it is UTF-16 or ASCII
  let isUtf16 = false;
  let decodedStr = '';
  
  if (strData[0] === 0x01) {
    // UTF-16 LE
    isUtf16 = true;
    decodedStr = strData.slice(1).toString('utf16le');
  } else {
    // ASCII/UTF-8
    decodedStr = strData.toString('utf8');
  }
  
  // Trim trailing junk (e.g. length of next section)
  // Usually, the next section length is 1 byte, so the last byte is the name length of next section
  // Let's print the length value, the character length, and the byte length of string
  const charLength = decodedStr.length;
  const byteLength = isUtf16 ? charLength * 2 : charLength;
  
  console.log(`Lang: ${current.lang.padEnd(8)} | Decoded VLQ: ${val.toString().padEnd(5)} | Chars: ${charLength.toString().padEnd(4)} | Bytes: ${byteLength.toString().padEnd(4)} | UTF16: ${isUtf16}`);
}
