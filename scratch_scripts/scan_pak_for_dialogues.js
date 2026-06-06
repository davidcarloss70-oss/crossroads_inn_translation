const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';

if (fs.existsSync(pakPath)) {
  console.log('Scanning Project.pak for dialogue patterns...');
  const fd = fs.openSync(pakPath, 'r');
  const bufferSize = 20 * 1024 * 1024; // 20MB chunks
  const buf = Buffer.alloc(bufferSize);
  
  let bytesRead;
  let offset = 0;
  
  const searchPattern1 = Buffer.from('Dialogue0', 'ascii');
  const searchPattern2 = Buffer.from('dialogue.Conversation', 'ascii');
  
  const matches1 = [];
  const matches2 = [];
  
  while ((bytesRead = fs.readSync(fd, buf, 0, bufferSize, offset)) > 0) {
    let pos = 0;
    while (true) {
      const idx = buf.indexOf(searchPattern1, pos);
      if (idx === -1 || idx >= bytesRead) break;
      matches1.push(offset + idx);
      pos = idx + 1;
    }
    
    pos = 0;
    while (true) {
      const idx = buf.indexOf(searchPattern2, pos);
      if (idx === -1 || idx >= bytesRead) break;
      matches2.push(offset + idx);
      pos = idx + 1;
    }
    
    offset += bytesRead - 1000; // Overlap by 1000 bytes
    if (bytesRead < bufferSize) break;
  }
  fs.closeSync(fd);
  
  console.log(`\nScan finished!`);
  console.log(`Found ${matches1.length} occurrences of "Dialogue0"`);
  console.log(`Found ${matches2.length} occurrences of "dialogue.Conversation"`);
  
  console.log('\nFirst 20 occurrences of "Dialogue0" offsets:');
  console.log(matches1.slice(0, 20));
  
  console.log('\nFirst 20 occurrences of "dialogue.Conversation" offsets:');
  console.log(matches2.slice(0, 20));
  
  // Save matches for the next step
  fs.writeFileSync('dialogue_offsets.json', JSON.stringify({ Dialogue0: matches1, Conversation: matches2 }, null, 2));
} else {
  console.log('Project.pak not found');
}
