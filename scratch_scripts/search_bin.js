const fs = require('fs');
const path = require('path');

const dpLauncherPath = 'C:\\Program Files (x86)\\GOG Galaxy\\Games\\Deadly Premonition\\DPLauncher.exe';
const dpPath = 'C:\\Program Files (x86)\\GOG Galaxy\\Games\\Deadly Premonition\\DP.exe';

function searchInBinary(filePath, query) {
  if (!fs.existsSync(filePath)) {
    console.log(`File not found: ${filePath}`);
    return;
  }
  console.log(`Searching for "${query}" in ${path.basename(filePath)}...`);
  const buffer = fs.readFileSync(filePath);
  
  // ASCII search
  const queryAscii = Buffer.from(query, 'ascii');
  let index = buffer.indexOf(queryAscii);
  while (index !== -1) {
    console.log(`  Found ASCII match at offset 0x${index.toString(16)}`);
    // Print 50 chars around
    const start = Math.max(0, index - 20);
    const end = Math.min(buffer.length, index + query.length + 50);
    console.log(`  Context: "${buffer.toString('ascii', start, end).replace(/[^ -~]/g, '.')}"`);
    index = buffer.indexOf(queryAscii, index + 1);
  }

  // UTF-16 LE search (wide chars)
  const queryUtf16 = Buffer.from(query, 'utf16le');
  index = buffer.indexOf(queryUtf16);
  while (index !== -1) {
    console.log(`  Found UTF-16LE match at offset 0x${index.toString(16)}`);
    const start = Math.max(0, index - 40);
    const end = Math.min(buffer.length, index + queryUtf16.length + 100);
    console.log(`  Context: "${buffer.toString('utf16le', start, end).replace(/[^ -~]/g, '.')}"`);
    index = buffer.indexOf(queryUtf16, index + 1);
  }
}

const query = process.argv[2] || 'esperto';
searchInBinary(dpLauncherPath, query);
searchInBinary(dpPath, query);
