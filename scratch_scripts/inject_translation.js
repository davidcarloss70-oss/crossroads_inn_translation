const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const ptTextPath = 'pt_text.txt';
const offset = 2567885632;
const expectedSize = 506216;

if (!fs.existsSync(ptTextPath)) {
  console.error(`Error: ${ptTextPath} not found! Run translate_en_text.js first.`);
  process.exit(1);
}

const ptBuf = fs.readFileSync(ptTextPath);
console.log(`Loaded ${ptTextPath}. Size: ${ptBuf.length} bytes.`);

if (ptBuf.length !== expectedSize) {
  console.error(`Error: Size mismatch! Expected ${expectedSize} bytes, but got ${ptBuf.length} bytes.`);
  process.exit(1);
}

if (!fs.existsSync(pakPath)) {
  console.error(`Error: Game pak file not found at ${pakPath}`);
  process.exit(1);
}

try {
  console.log(`Opening ${pakPath} for writing...`);
  const fd = fs.openSync(pakPath, 'r+'); // Open for reading and writing

  console.log(`Writing translation buffer to offset ${offset}...`);
  const written = fs.writeSync(fd, ptBuf, 0, expectedSize, offset);
  
  fs.closeSync(fd);
  console.log(`Successfully wrote ${written} bytes at offset ${offset}!`);
} catch (err) {
  console.error('An error occurred during injection:', err);
  process.exit(1);
}
