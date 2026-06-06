const fs = require('fs');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project.pak';
const fd = fs.openSync(pakPath, 'r');

const offsets = [
  1306912482,
  1561356001,
  2567885834,
  3525387322,
  3662790163,
  3740053071,
  3753182601,
  3787561574
];

console.log('Extraindo e identificando os idiomas nos 8 offsets de localização...');

offsets.forEach((absOff, idx) => {
  // Ler 40 KB a partir de 1000 bytes antes do offset da palavra
  const startRead = absOff - 1000;
  const sizeToRead = 40000;
  const buf = Buffer.alloc(sizeToRead);
  fs.readSync(fd, buf, 0, sizeToRead, startRead);

  // Tentar encontrar o início real do arquivo. Como vimos, ele começa com MTRL
  const mtrlPos = buf.indexOf(Buffer.from('MTRL'));
  
  let finalBuf;
  let fileOffset;
  if (mtrlPos !== -1) {
    // O arquivo começa em startRead + mtrlPos
    fileOffset = startRead + mtrlPos;
    finalBuf = buf.slice(mtrlPos);
  } else {
    // Fallback: assume início em absOff - 495
    fileOffset = absOff - 495;
    finalBuf = buf.slice(1000 - 495);
  }

  // Identificar idioma buscando palavras específicas
  let lang = 'UNKNOWN';
  const textContent = finalBuf.toString('utf8');
  
  if (textContent.includes('Ausruhen') || textContent.includes('Kraftstoff')) {
    lang = 'Alemão (DE)';
  } else if (textContent.includes('Bed rest') || textContent.includes('Add fuel')) {
    lang = 'Inglês (EN)';
  } else if (textContent.includes('Odpoczynek') || textContent.includes('Uzupe')) { // Uzupelnij paliwo
    lang = 'Polonês (PL)';
  } else if (textContent.includes('repos') || textContent.includes('Ajouter du')) {
    lang = 'Francês (FR)';
  } else if (textContent.includes('Отдых') || textContent.includes('Добавить')) {
    lang = 'Russo (RU)';
  } else if (textContent.includes('Riposo') || textContent.includes('Aggiungi')) {
    lang = 'Italiano (IT)';
  } else if (textContent.includes('Descanso') || textContent.includes('Añadir')) {
    lang = 'Espanhol (ES)';
  } else if (textContent.includes('Descanso') || textContent.includes('Adicionar')) {
    lang = 'Português (PT)';
  }

  // Salvar o arquivo extraído
  const fileName = `lang_${idx + 1}_${lang.replace(/[^a-zA-Z0-9]/g, '_')}.bin`;
  fs.writeFileSync(fileName, finalBuf);

  console.log(`[+] Bloco #${idx + 1}:`);
  console.log(`  - Offset Absoluto de Início Estimado: ${fileOffset} (0x${fileOffset.toString(16)})`);
  console.log(`  - Idioma Identificado: ${lang}`);
  console.log(`  - Salvo como: ${fileName}`);
  
  // Imprimir os primeiros 150 caracteres do texto de localização real
  const locStartIdx = finalBuf.indexOf(Buffer.from('act'));
  if (locStartIdx !== -1) {
    console.log(`  - Amostra do Texto: "${finalBuf.toString('ascii', locStartIdx, locStartIdx + 150).replace(/[^ -~\n\r\t]/g, '.')}"`);
  }
});

fs.closeSync(fd);
