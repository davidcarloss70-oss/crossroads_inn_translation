const fs = require('fs');
const path = require('path');

const pakMappedPath = path.join(__dirname, 'pak_mapped_files.json');
const targetOffset = 2889180948;

if (fs.existsSync(pakMappedPath)) {
  console.log('Loading pak_mapped_files.json...');
  const files = JSON.parse(fs.readFileSync(pakMappedPath, 'utf8'));
  console.log(`Total files in pak_mapped_files.json: ${files.length}`);
  
  let found = null;
  files.forEach(f => {
    const off = parseInt(f.offset, 10);
    const sz = parseInt(f.size, 10);
    if (off <= targetOffset && off + sz > targetOffset) {
      found = f;
    }
  });
  
  if (found) {
    console.log('FOUND FILE ENTRY:', found);
    const relativePos = targetOffset - parseInt(found.offset, 10);
    console.log(`Relative position inside file: ${relativePos}`);
  } else {
    let closestBefore = null;
    let closestAfter = null;
    files.forEach(f => {
      const off = parseInt(f.offset, 10);
      if (isNaN(off)) return;
      if (off <= targetOffset) {
        if (!closestBefore || off > parseInt(closestBefore.offset, 10)) closestBefore = f;
      } else {
        if (!closestAfter || off < parseInt(closestAfter.offset, 10)) closestAfter = f;
      }
    });
    console.log('Closest file starting BEFORE targetOffset:', closestBefore);
    console.log('Closest file starting AFTER targetOffset:', closestAfter);
  }
} else {
  console.log('pak_mapped_files.json not found');
}
