const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');

const langs = ['chinese', 'french', 'german', 'polish', 'russian', 'spanish'];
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

matches.sort((a, b) => a.idx - b.idx);

matches.forEach(m => {
  const start = m.idx + m.lang.length;
  // Decode VLQ length
  let val = 0;
  let shift = 0;
  let bytesRead = 0;
  while (start + bytesRead < buf.length) {
    const b = buf[start + bytesRead];
    val |= (b & 0x7f) << shift;
    bytesRead++;
    shift += 7;
    if ((b & 0x80) === 0) break;
  }
  
  // Now let's inspect the string encoding
  // Esenthel Engine string encoding:
  // If the lowest bit of the length descriptor is set? Or if it's UTF-16 vs UTF-8?
  // Let's decode the string based on the VLQ value
  // Let's print the first 20 bytes of string data
  const strStart = start + bytesRead;
  const hexSlice = buf.slice(strStart, strStart + 16).toString('hex');
  
  console.log(`Lang: ${m.lang.padEnd(8)} | VLQ: ${val.toString().padEnd(4)} | Hex start: ${hexSlice}`);
});
