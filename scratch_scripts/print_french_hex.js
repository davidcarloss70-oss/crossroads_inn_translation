const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');

// Let's find "french" in the chunk
const pattern = Buffer.from('french', 'ascii');
let idx = buf.indexOf(pattern);
if (idx !== -1) {
  console.log(`Found "french" at relative offset ${idx}`);
  
  // Read length byte immediately after "french"
  const lenByte = buf[idx + 6];
  console.log(`Length byte: 0x${lenByte.toString(16)} (${lenByte} decimal)`);
  
  // Print the next 200 bytes in hex and UTF-16 LE
  const start = idx + 7;
  const end = start + 200;
  const slice = buf.slice(start, end);
  console.log('Hex:', slice.toString('hex'));
  
  // Try to decode as UTF-16 LE
  console.log('UTF-16 LE:', slice.toString('utf16le'));
} else {
  console.log('"french" not found');
}
