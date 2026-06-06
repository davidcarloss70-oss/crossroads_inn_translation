const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));
const files = data.sort((a, b) => (BigInt(a.offset) < BigInt(b.offset) ? -1 : 1));

const offset = 3753958547n;

let prevFile = null;
for (let i = 0; i < files.length; i++) {
  const fOff = BigInt(files[i].offset);
  if (fOff === offset) {
    prevFile = files[i-1];
    break;
  }
}

console.log('Mapped file immediately before 3753958547:');
console.log(prevFile);
