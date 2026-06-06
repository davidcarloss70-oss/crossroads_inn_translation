const fs = require('fs');
const path = require('path');

const cleanMappedPath = path.join(__dirname, 'clean_mapped_files.json');
if (fs.existsSync(cleanMappedPath)) {
  const files = JSON.parse(fs.readFileSync(cleanMappedPath, 'utf8'));
  console.log(`clean_mapped_files.json sample entry:`, files[0]);
}

const pakMappedPath = path.join(__dirname, 'pak_mapped_files.json');
if (fs.existsSync(pakMappedPath)) {
  // Let's read only a part of pak_mapped_files.json or parse a sample
  const text = fs.readFileSync(pakMappedPath, 'utf8');
  // Just print the first 200 chars
  console.log(`pak_mapped_files.json start:`, text.substring(0, 500));
}
