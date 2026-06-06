const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));
const files = data.sort((a, b) => (BigInt(a.offset) < BigInt(b.offset) ? -1 : 1));

const offset = 3753182381n;

let nextFile = null;
for (let i = 0; i < files.length; i++) {
  const fOff = BigInt(files[i].offset);
  if (fOff > offset) {
    nextFile = files[i];
    break;
  }
}

console.log('Next mapped file after 3753182381:');
console.log(nextFile);
