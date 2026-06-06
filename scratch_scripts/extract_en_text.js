const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

// Inglês começa em 2567885632
const offset = 2567885632;
const size = 506733;

const buf = Buffer.alloc(size);
fs.readSync(fd, buf, 0, size, offset);
fs.closeSync(fd);

fs.writeFileSync('en_text.txt', buf);
console.log('Textos em inglês extraídos com sucesso para en_text.txt');

// Mostrar as primeiras 20 linhas
const lines = buf.toString('utf8').split('\n');
console.log('\n--- Primeiras 20 linhas do arquivo en_text.txt ---');
lines.slice(0, 20).forEach((l, i) => console.log(`${i + 1}: ${l}`));
