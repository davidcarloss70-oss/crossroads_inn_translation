const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, 'pak_mapped_files_correct.json');
const targetOffset = 2889180948n;
const maxPakSize = 14249595297n; // 14.2 GB

if (fs.existsSync(jsonPath)) {
  const files = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  console.log(`Loaded ${files.length} entries.`);
  
  let match = null;
  let closestBefore = null;
  let closestAfter = null;
  
  files.forEach(f => {
    if (f.name === 'UNKNOWN') return;
    const off = BigInt(f.offset);
    const sz = BigInt(f.size);
    
    // Ignore invalid sizes or offsets
    if (sz <= 0n || off <= 0n || off + sz > maxPakSize) return;
    
    if (off <= targetOffset && off + sz > targetOffset) {
      match = f;
    }
    
    if (off <= targetOffset) {
      if (!closestBefore || off > BigInt(closestBefore.offset)) {
        closestBefore = f;
      }
    } else {
      if (!closestAfter || off < BigInt(closestAfter.offset)) {
        closestAfter = f;
      }
    }
  });
  
  if (match) {
    console.log('MATCH FOUND:', match);
  } else {
    console.log('NO MATCH FOUND.');
    if (closestBefore) {
      console.log('Closest file before:', closestBefore, 'ends at:', BigInt(closestBefore.offset) + BigInt(closestBefore.size));
    }
    if (closestAfter) {
      console.log('Closest file after:', closestAfter);
    }
  }
} else {
  console.log('pak_mapped_files_correct.json not found');
}
