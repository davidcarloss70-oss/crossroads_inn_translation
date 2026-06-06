const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));

const target1 = 2567885632n;
const target2 = 3753182381n;

console.log('Searching for files near target offsets (0 to -100 bytes difference)...');

for (const f of data) {
  const fOff = BigInt(f.offset);
  const size = BigInt(f.size);
  
  if (fOff <= target1 && fOff >= target1 - 100n) {
    console.log(`Match for Block 1 (2567885632):`, f, `diff: ${target1 - fOff}`);
  }
  
  if (fOff <= target2 && fOff >= target2 - 100n) {
    console.log(`Match for Block 2 (3753182381):`, f, `diff: ${target2 - fOff}`);
  }
}
