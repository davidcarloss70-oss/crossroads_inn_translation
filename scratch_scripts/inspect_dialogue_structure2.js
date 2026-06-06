const fs = require('fs');
const path = require('path');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const offsets = [139335168, 685765636, 2889180936];

function readVLQ(buffer, offset) {
  let val = 0;
  let shift = 0;
  let bytesRead = 0;
  while (offset + bytesRead < buffer.length) {
    const b = buffer[offset + bytesRead];
    val |= (b & 0x7f) << shift;
    bytesRead++;
    shift += 7;
    if ((b & 0x80) === 0) break;
  }
  return { val, bytesRead };
}

function decodeEsenthelString(buffer, offset) {
  const { val: lenVal, bytesRead } = readVLQ(buffer, offset);
  if (lenVal === 0) {
    return { str: '', bytesConsumed: bytesRead, isUnicode: false, charCount: 0, vlqValue: lenVal, vlqBytes: bytesRead };
  }
  
  const isUnicode = (Math.floor(lenVal / 64) % 2 === 1);
  let charCount = 0;
  if (isUnicode) {
    const Q = Math.floor(lenVal / 128);
    charCount = lenVal - 63 - 64 * Q;
  } else {
    // Se isUnicode é falso, como a engine decodifica?
    // Se a engine fizer simplesmente charCount = lenVal,
    // então como lenVal / 64 % 2 é par, lenVal pode ser maior que 63?
    // Vamos ver!
    const Q = Math.floor(lenVal / 128);
    charCount = lenVal - 64 * Q;
  }
  
  const byteLength = isUnicode ? charCount * 2 : charCount;
  const strStart = offset + bytesRead;
  
  let str = '';
  if (isUnicode) {
    str = buffer.slice(strStart, strStart + byteLength).toString('utf16le');
  } else {
    str = buffer.slice(strStart, strStart + byteLength).toString('utf8');
  }
  
  return {
    str,
    bytesConsumed: bytesRead + byteLength,
    isUnicode,
    charCount,
    vlqValue: lenVal,
    vlqBytes: bytesRead
  };
}

const fd = fs.openSync(pakPath, 'r');

offsets.forEach(offset => {
  console.log(`\n--- Analisando offset ${offset} ---`);
  const buf = Buffer.alloc(10000);
  fs.readSync(fd, buf, 0, 10000, offset - 64);
  
  // Vamos procurar por Dialogue e depois decodificar
  let pos = 0;
  while (true) {
    const idx = buf.indexOf('Dialogue', pos);
    if (idx === -1 || idx > buf.length - 200) break;
    
    console.log(`Dialogue encontrado no offset buffer ${idx}`);
    // Vamos tentar decodificar a string que antecede
    for (let k = idx - 1; k >= Math.max(0, idx - 50); k--) {
      try {
        const decoded = decodeEsenthelString(buf, k);
        if (k + decoded.bytesConsumed === idx + 9) {
          console.log(`Chave dialogue encontrada: "${decoded.str}" no offset relativo ${k}`);
          // Agora vamos ler o valor que segue
          const valStart = k + decoded.bytesConsumed;
          const valDecoded = decodeEsenthelString(buf, valStart);
          console.log(`Valor: "${valDecoded.str.replace(/\0/g, '\\0').substring(0, 100)}..."`);
          console.log(`VLQ Value: ${valDecoded.vlqValue} (hex: ${buf.slice(valStart, valStart + valDecoded.vlqBytes).toString('hex')})`);
          console.log(`IsUnicode: ${valDecoded.isUnicode} | Chars: ${valDecoded.charCount} | Bytes: ${valDecoded.bytesConsumed - valDecoded.vlqBytes}`);
          console.log(`Hex bytes de dados: ${buf.slice(valStart + valDecoded.vlqBytes, valStart + valDecoded.bytesConsumed).toString('hex').substring(0, 100)}`);
          break;
        }
      } catch (e) {}
    }
    pos = idx + 1;
  }
});

fs.closeSync(fd);
