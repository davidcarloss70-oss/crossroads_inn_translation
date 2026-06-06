const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));
const offset = 3753182381n;

console.log('Searching for any entry that covers offset 3753182381...');
let found = false;

for (const f of data) {
  const fOff = BigInt(f.offset);
  const fSize = BigInt(f.size);
  
  if (fOff <= offset && fOff + fSize > offset) {
    console.log('Found covering entry:', f);
    found = true;
  }
}

if (!found) {
  console.log('No covering entry found!');
}

// Let's also check if there is an exact match for 3753182381 (maybe with a small metadata header offset of 4 or 8 bytes)
console.log('\nChecking for close offsets (within 100 bytes)...');
for (const f of data) {
  const fOff = BigInt(f.offset);
  const diff = fOff - offset;
  if (diff >= -100n && diff <= 100n) {
    console.log('Close entry:', f, 'diff:', diff.toString());
  }
}
