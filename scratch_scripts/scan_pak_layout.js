const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
if (!fs.existsSync(pakPath)) {
  console.log('Project.pak not found!');
  process.exit(1);
}

const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(100000);
fs.readSync(fd, buf, 0, buf.length, 0);
fs.closeSync(fd);

console.log('--- Buscando onde as strings legíveis terminam ---');

// Vamos verificar blocos de 100 bytes e ver se eles são principalmente strings UTF-16 BE legíveis
for (let offset = 20; offset < buf.length - 100; offset += 100) {
  let asciiCount = 0;
  let nullCount = 0;
  for (let i = 0; i < 100; i += 2) {
    const charCode = buf.readUInt16BE(offset + i);
    if (charCode === 0) {
      nullCount++;
    } else if (charCode >= 32 && charCode <= 126) {
      asciiCount++;
    }
  }
  
  const isText = (asciiCount > 25);
  console.log(`Offset ${String(offset).padStart(5, ' ')}: ASCII chars = ${asciiCount} | Nulls = ${nullCount} | isText = ${isText}`);
}
