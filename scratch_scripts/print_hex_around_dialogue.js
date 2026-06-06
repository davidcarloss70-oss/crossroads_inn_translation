const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');
const pattern = Buffer.from('Dialogue0', 'ascii');
const idx = buf.indexOf(pattern);

console.log(`Dialogue0 index in chunk: ${idx}`);

// Vamos imprimir a partir de idx - 30 ate idx + 200 em hex e ascii
for (let i = idx - 32; i < idx + 300; i += 16) {
  if (i < 0) continue;
  const slice = buf.slice(i, i + 16);
  const hex = slice.toString('hex');
  const ascii = slice.toString('ascii').replace(/[^ -~]/g, '.');
  console.log(`${i.toString().padStart(6)}: ${hex.padEnd(32)} | ${ascii}`);
}
