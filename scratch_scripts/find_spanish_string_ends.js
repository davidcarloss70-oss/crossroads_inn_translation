const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');
const pattern = Buffer.from('spanish', 'ascii');
let idx = buf.indexOf(pattern);

if (idx !== -1) {
  console.log(`Spanish starts at relative offset ${idx}`);
  
  // Find where the next dialogue or marker starts
  // Usually, it's followed by "dialogue"
  const nextIdx = buf.indexOf(Buffer.from('dialogue', 'ascii'), idx + 7);
  console.log(`Next dialogue/marker starts at relative offset ${nextIdx}`);
  
  const spanishData = buf.slice(idx + 7, nextIdx);
  console.log(`Spanish data length: ${spanishData.length} bytes`);
  console.log('Spanish data hex:', spanishData.toString('hex'));
  
  // Let's decode as UTF-16 LE
  console.log('Decoded as UTF-16 LE:', spanishData.toString('utf16le'));
  
} else {
  console.log('"spanish" not found');
}
