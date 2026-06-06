const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

// Dados do arquivo #8926:
// Nome: "c8!8pujz0jh6205dynovmpp4"
// Tamanho: 22787
// Offset: 3525386827

const size = 22787;
const offset = 3525386827;

const buf = Buffer.alloc(size);
fs.readSync(fd, buf, 0, size, offset);
fs.closeSync(fd);

fs.writeFileSync('extracted_8926.bin', buf);
console.log('Arquivo #8926 extraído e salvo como extracted_8926.bin');

// Converter parte legível em strings
console.log('\n--- Primeiros 1000 caracteres de texto legível (ASCII) ---');
console.log(buf.toString('ascii').replace(/[^ -~\n\r\t]/g, '.').slice(0, 1000));
