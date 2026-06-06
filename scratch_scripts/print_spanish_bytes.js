const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');
const pattern = Buffer.from('spanish', 'ascii');
let idx = buf.indexOf(pattern);

if (idx !== -1) {
  console.log(`Spanish starts at relative offset ${idx}`);
  
  // Print 40 bytes around Spanish length and text
  const start = idx;
  const end = idx + 45;
  const slice = buf.slice(start, end);
  
  console.log('Hex:  ', slice.toString('hex'));
  console.log('ASCII:', slice.toString('ascii').replace(/[^ -~]/g, '.'));
} else {
  console.log('"spanish" not found');
}
