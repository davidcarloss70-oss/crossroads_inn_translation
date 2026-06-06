const fs = require('fs');

const data = JSON.parse(fs.readFileSync('pak_mapped_files_correct.json'));

const target1 = 2567885632n;
const target2 = 3753182381n;

console.log('Searching for D such that offset_in_json + D = target_offset...');

// Let's filter out entries with garbage values
const validFiles = data.filter(f => {
  const off = BigInt(f.offset);
  const size = BigInt(f.size);
  return off > 0n && off < 14000000000n && size > 0n && size < 10000000n;
});

console.log(`Analyzing ${validFiles.length} valid metadata entries...`);

// Let's find if there is a file in validFiles whose content matches the start of Block 1 or Block 2!
// Wait! If the metadata table points to the files, then we can read from the pak at the offset stored in the entry.
// If the content starts with "act14=\n{" or "act14=\r\n{", then that entry is our file!
// This is 100% bulletproof! We don't need to guess D! We can just read the first few bytes of every file in the pak using the offsets in the metadata!

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

let found1 = null;
let found2 = null;

for (const f of validFiles) {
  const off = Number(f.offset);
  const size = Number(f.size);
  
  if (size < 10) continue;
  
  const buf = Buffer.alloc(10);
  try {
    fs.readSync(fd, buf, 0, 10, off);
    const text = buf.toString('utf8');
    
    if (text.startsWith('act14=')) {
      console.log('Found matching file in table:', f);
      // Let's read more to see which block it is
      const fullBuf = Buffer.alloc(500);
      fs.readSync(fd, fullBuf, 0, 500, off);
      const fullText = fullBuf.toString('utf8');
      
      if (fullText.includes('Fale com Elissa') || fullText.includes('Talk with Ellisa')) {
        console.log(`Details: Offset on disk: ${off}, size: ${size}`);
      }
    }
  } catch (err) {
    // ignore read errors
  }
}

fs.closeSync(fd);
