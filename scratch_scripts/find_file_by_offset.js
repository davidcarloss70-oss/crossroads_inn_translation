const fs = require('fs');
const path = require('path');

const cleanMappedPath = path.join(__dirname, 'clean_mapped_files.json');
const targetOffset = 2889180948;

if (fs.existsSync(cleanMappedPath)) {
  const files = JSON.parse(fs.readFileSync(cleanMappedPath, 'utf8'));
  console.log(`Searching for file containing offset ${targetOffset}...`);
  
  let found = null;
  files.forEach(f => {
    const off = parseInt(f.offset, 10);
    const sz = parseInt(f.size, 10);
    if (off <= targetOffset && off + sz > targetOffset) {
      found = f;
    }
  });
  
  if (found) {
    console.log('Found file entry:', found);
    const relativePos = targetOffset - parseInt(found.offset, 10);
    console.log(`Relative position inside file: ${relativePos}`);
  } else {
    console.log('No file found containing that offset.');
  }
} else {
  console.log('clean_mapped_files.json not found');
}
