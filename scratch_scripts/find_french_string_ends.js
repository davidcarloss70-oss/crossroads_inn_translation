const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');
const pattern = Buffer.from('french', 'ascii');
let idx = buf.indexOf(pattern);

if (idx !== -1) {
  console.log(`French starts at relative offset ${idx}`);
  
  // Let's print the bytes starting at idx + 6 until we find "german"
  const germanIdx = buf.indexOf(Buffer.from('german', 'ascii'), idx);
  console.log(`German starts at relative offset ${germanIdx}`);
  
  const frenchData = buf.slice(idx + 6, germanIdx);
  console.log(`French data length: ${frenchData.length} bytes`);
  console.log('French data hex:', frenchData.toString('hex'));
  
  // Let's check the first few bytes:
  console.log(`First byte: 0x${frenchData[0].toString(16)} (${frenchData[0]} decimal)`);
  console.log(`Second byte: 0x${frenchData[1].toString(16)} (${frenchData[1]} decimal)`);
  console.log(`Third byte: 0x${frenchData[2].toString(16)} (${frenchData[2]} decimal)`);
  
  // Let's print the rest of the bytes
  const textBytes = frenchData.slice(3); // skip first 3 bytes?
  console.log(`Text bytes size: ${textBytes.length} bytes`);
  console.log('Text decoded as UTF-16 LE:', textBytes.toString('utf16le'));
  
} else {
  console.log('"french" not found');
}
