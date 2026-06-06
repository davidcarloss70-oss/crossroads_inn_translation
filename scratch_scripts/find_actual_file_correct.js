const fs = require('fs');
const path = require('path');

const pakMappedPath = path.join(__dirname, 'pak_mapped_files_correct.json');
const targetOffset = 2889180948;

if (fs.existsSync(pakMappedPath)) {
  const files = JSON.parse(fs.readFileSync(pakMappedPath, 'utf8'));
  console.log(`Loaded ${files.length} entries from pak_mapped_files_correct.json`);
  
  const actualFiles = files.filter(f => f.name && f.name !== 'UNKNOWN');
  console.log(`Actual non-UNKNOWN files: ${actualFiles.length}`);
  
  let found = null;
  actualFiles.forEach(f => {
    const off = parseInt(f.offset, 10);
    const sz = parseInt(f.size, 10);
    if (off <= targetOffset && off + sz > targetOffset) {
      found = f;
    }
  });
  
  if (found) {
    console.log('FOUND ACTUAL FILE ENTRY:', found);
    const relativePos = targetOffset - parseInt(found.offset, 10);
    console.log(`Relative position inside file: ${relativePos}`);
  } else {
    let closestBefore = null;
    let closestAfter = null;
    actualFiles.forEach(f => {
      const off = parseInt(f.offset, 10);
      if (isNaN(off)) return;
      if (off <= targetOffset) {
        if (!closestBefore || off > parseInt(closestBefore.offset, 10)) closestBefore = f;
      } else {
        if (!closestAfter || off < parseInt(closestAfter.offset, 10)) closestAfter = f;
      }
    });
    console.log('Closest actual file starting BEFORE targetOffset:');
    if (closestBefore) {
      const off = parseInt(closestBefore.offset, 10);
      const sz = parseInt(closestBefore.size, 10);
      console.log(closestBefore, `Ends at: ${off + sz} (Distance: ${targetOffset - off})`);
    }
    console.log('Closest actual file starting AFTER targetOffset:');
    if (closestAfter) {
      const off = parseInt(closestAfter.offset, 10);
      console.log(closestAfter, `Starts at: ${off} (Distance: ${off - targetOffset})`);
    }
  }
} else {
  console.log('pak_mapped_files_correct.json not found');
}
