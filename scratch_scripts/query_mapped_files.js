const fs = require('fs');
const path = require('path');

const cleanMappedPath = path.join(__dirname, 'clean_mapped_files.json');
if (fs.existsSync(cleanMappedPath)) {
  const files = JSON.parse(fs.readFileSync(cleanMappedPath, 'utf8'));
  console.log(`Total mapped files: ${files.length}`);
  
  // Filter files that might contain dialogue
  const filtered = files.filter(f => {
    const p = f.path.toLowerCase();
    return p.includes('dialog') || p.includes('chat') || p.includes('conversation') || p.endsWith('.mes') || p.endsWith('.tlk');
  });
  
  console.log('Filtered files:');
  filtered.forEach(f => {
    console.log(`  Path: ${f.path}, Offset: ${f.offset}, Size: ${f.size}`);
  });
} else {
  console.log('clean_mapped_files.json not found');
}
