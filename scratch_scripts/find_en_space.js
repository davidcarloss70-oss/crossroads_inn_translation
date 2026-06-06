const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

const enStart = 2567885339; // Offset de início do inglês
const readSize = 3000000; // Ler 3 MB para analisar onde termina o inglês
const buf = Buffer.alloc(readSize);
fs.readSync(fd, buf, 0, readSize, enStart);
fs.closeSync(fd);

console.log('Analisando o arquivo do Inglês a partir de 2567885339...');

// O arquivo de inglês contém textos em formato "chave=valor" separados por quebra de linha.
// Vamos varrer o buffer e encontrar onde terminam os textos legíveis.
let lastTextOffset = 0;
let consecutiveNonAscii = 0;

for (let i = 0; i < buf.length; i++) {
  const c = buf[i];
  // Caracteres ASCII legíveis comuns em traduções (incluindo quebras de linha e tabulações)
  const isPrintable = (c >= 32 && c <= 126) || c === 10 || c === 13 || c === 9 || c === 96; // 96 é a crase `
  
  if (isPrintable) {
    lastTextOffset = i;
    consecutiveNonAscii = 0;
  } else {
    consecutiveNonAscii++;
    if (consecutiveNonAscii > 20) {
      // Se encontrarmos mais de 20 bytes não legíveis consecutivos, assumimos que o arquivo de texto terminou!
      break;
    }
  }
}

const textLength = lastTextOffset + 1;
console.log(`\nOs textos legíveis em inglês terminam após ${textLength} bytes.`);
console.log(`\nÚltimos 200 caracteres do texto de inglês encontrado:`);
console.log(buf.toString('ascii', Math.max(0, textLength - 200), textLength).replace(/[^ -~\n\r\t]/g, '.'));

// Exibir os bytes seguintes após o final dos textos legíveis
const nextBytes = buf.slice(textLength, textLength + 100);
console.log(`\nPróximos 100 bytes após o texto de inglês (Hex):`);
console.log(nextBytes.toString('hex'));
console.log(`Próximos 100 bytes após o texto de inglês (ASCII):`);
console.log(nextBytes.toString('ascii').replace(/[^ -~\n\r\t]/g, '.'));
