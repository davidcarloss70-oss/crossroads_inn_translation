const fs = require('fs');
const path = require('path');

const targetStr1 = "That's more like it! Now, to use our storage room";
const targetStr2 = "Barrels and a storage shelf";

// 1. Search in scratch directory
const scratchDir = __dirname;
const files = fs.readdirSync(scratchDir);
console.log('=== Searching in scratch directory ===');
files.forEach(f => {
  const filePath = path.join(scratchDir, f);
  if (fs.statSync(filePath).isFile()) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.includes(targetStr1) || content.includes(targetStr2)) {
        console.log(`Found in file: ${f}`);
      }
    } catch (e) {}
  }
});

// 2. Search in Project.pak
const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (fs.existsSync(pakPath)) {
  console.log('\n=== Searching in Project.pak ===');
  const fd = fs.openSync(pakPath, 'r');
  const bufferSize = 10 * 1024 * 1024; // 10MB chunks
  const buf = Buffer.alloc(bufferSize);
  
  let bytesRead;
  let offset = 0;
  
  const searchBuf1 = Buffer.from(targetStr1, 'utf8');
  const searchBuf2 = Buffer.from(targetStr2, 'utf8');
  
  while ((bytesRead = fs.readSync(fd, buf, 0, bufferSize, offset)) > 0) {
    const idx1 = buf.indexOf(searchBuf1);
    if (idx1 !== -1) {
      console.log(`Found targetStr1 in Project.pak at offset: ${offset + idx1}`);
    }
    const idx2 = buf.indexOf(searchBuf2);
    if (idx2 !== -1) {
      console.log(`Found targetStr2 in Project.pak at offset: ${offset + idx2}`);
    }
    
    // Move forward, overlap by search length to avoid boundary misses
    offset += bytesRead - 100;
    if (bytesRead < bufferSize) break;
  }
  fs.closeSync(fd);
} else {
  console.log('Project.pak not found');
}
