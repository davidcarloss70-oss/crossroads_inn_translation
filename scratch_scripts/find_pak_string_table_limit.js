const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(10 * 1024 * 1024); // Lemos os primeiros 10 MB
fs.readSync(fd, buf, 0, buf.length, 0);
fs.closeSync(fd);

console.log('Varrendo os primeiros 10 MB para encontrar o fim da tabela de strings...');

let currentOffset = 20;
let consecutiveNonTextPairs = 0;
let textPairsCount = 0;
let totalStrings = 0;

while (currentOffset < buf.length - 1) {
  const charCode = buf.readUInt16BE(currentOffset);
  
  if (charCode === 0) {
    totalStrings++;
    currentOffset += 2;
    consecutiveNonTextPairs = 0;
  } else if ((charCode >= 32 && charCode <= 126) || charCode === 9 || charCode === 10 || charCode === 13) {
    textPairsCount++;
    currentOffset += 2;
    consecutiveNonTextPairs = 0;
  } else {
    consecutiveNonTextPairs++;
    if (consecutiveNonTextPairs > 10) {
      console.log(`Fim provável da tabela de strings detectado no offset: ${currentOffset - 20}`);
      console.log(`Total de strings lidas: ${totalStrings}`);
      console.log(`Total de caracteres de texto lidos: ${textPairsCount}`);
      break;
    }
    currentOffset += 2;
  }
}

// Vamos inspecionar 256 bytes a partir do ponto onde parou
const stopOffset = currentOffset - 20;
console.log(`\nInspecionando bytes em torno do stop offset (${stopOffset}):`);
const hexSlice = buf.toString('hex', stopOffset - 32, stopOffset + 128);
console.log(hexSlice.match(/.{1,32}/g).join('\n'));

console.log('\nComo ASCII purgado:');
console.log(buf.toString('ascii', stopOffset - 32, stopOffset + 128).replace(/[^ -~]/g, '.'));
