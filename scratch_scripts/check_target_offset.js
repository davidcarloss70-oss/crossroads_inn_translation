const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));
const offset = 2567885632n;

console.log('Checking for close offsets to 2567885632 (within 100 bytes)...');
for (const f of data) {
  const fOff = BigInt(f.offset);
  const diff = fOff - offset;
  if (diff >= -100n && diff <= 100n) {
    console.log('Close entry:', f, 'diff:', diff.toString());
  }
}
