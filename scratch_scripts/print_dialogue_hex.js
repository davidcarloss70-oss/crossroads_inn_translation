const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');

console.log(`Chunk size: ${buf.length} bytes`);

function printAround(pattern) {
  const pBuf = Buffer.from(pattern, 'ascii');
  let pos = 0;
  while (true) {
    const idx = buf.indexOf(pBuf, pos);
    if (idx === -1) break;
    
    console.log(`\n=== Found "${pattern}" at relative offset ${idx} ===`);
    
    // Print 30 bytes before and 150 bytes after in hex and ascii
    const start = Math.max(0, idx - 30);
    const end = Math.min(buf.length, idx + 150);
    
    const hexSlice = buf.slice(start, end).toString('hex');
    const asciiSlice = buf.slice(start, end).toString('ascii').replace(/[^ -~]/g, '.');
    
    console.log('Hex:   ' + hexSlice.match(/.{1,32}/g).join('\nHex:   '));
    console.log('ASCII: ' + asciiSlice.match(/.{1,16}/g).join('\nASCII: '));
    
    pos = idx + 1;
  }
}

printAround('Dialogue0');
printAround('Dialogue1');
printAround('Dialogue2');
