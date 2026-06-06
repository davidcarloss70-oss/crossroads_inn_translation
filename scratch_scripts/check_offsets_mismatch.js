const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));
const offsets = [1306912253, 1561355764, 2567885632, 3525387094, 3662789945, 3740052844, 3753182381, 3787561270];

console.log('Searching for offsets in PAK mapping...');
offsets.forEach(off => {
  const match = data.find(f => {
    // Check if the offset matches (or if it's off by a small amount, like Esenthel metadata)
    const fOff = BigInt(f.offset);
    const diff = fOff - BigInt(off);
    return diff >= -100n && diff <= 100n;
  });
  
  if (match) {
    console.log(`Offset ${off} matches entry:`, match);
  } else {
    console.log(`Offset ${off} NOT mapped`);
  }
});
