const fs = require('fs');

function stringToWindows1252(str) {
  const buf = Buffer.alloc(str.length);
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 128) {
      buf[i] = code;
    } else {
      switch (str[i]) {
        case 'á': buf[i] = 0xe1; break;
        case 'à': buf[i] = 0xe0; break;
        case 'â': buf[i] = 0xe2; break;
        case 'ã': buf[i] = 0xe3; break;
        case 'ä': buf[i] = 0xe4; break;
        case 'é': buf[i] = 0xe9; break;
        case 'è': buf[i] = 0xe8; break;
        case 'ê': buf[i] = 0xea; break;
        case 'ë': buf[i] = 0xeb; break;
        case 'í': buf[i] = 0xed; break;
        case 'ì': buf[i] = 0xec; break;
        case 'î': buf[i] = 0xee; break;
        case 'ï': buf[i] = 0xef; break;
        case 'ó': buf[i] = 0xf3; break;
        case 'ò': buf[i] = 0xf2; break;
        case 'ô': buf[i] = 0xf4; break;
        case 'õ': buf[i] = 0xf5; break;
        case 'ö': buf[i] = 0xf6; break;
        case 'ú': buf[i] = 0xfa; break;
        case 'ù': buf[i] = 0xf9; break;
        case 'û': buf[i] = 0xfb; break;
        case 'ü': buf[i] = 0xfc; break;
        case 'ç': buf[i] = 0xe7; break;
        case 'Á': buf[i] = 0xc1; break;
        case 'À': buf[i] = 0xc0; break;
        case 'Â': buf[i] = 0xc2; break;
        case 'Ã': buf[i] = 0xc3; break;
        case 'É': buf[i] = 0xc9; break;
        case 'È': buf[i] = 0xc8; break;
        case 'Ê': buf[i] = 0xca; break;
        case 'Í': buf[i] = 0xc9; // I sem acento / I com acento
        case 'Ì': buf[i] = 0xcc; break;
        case 'Î': buf[i] = 0xce; break;
        case 'Ó': buf[i] = 0xd3; break;
        case 'Ò': buf[i] = 0xd2; break;
        case 'Ô': buf[i] = 0xd4; break;
        case 'Õ': buf[i] = 0xd5; break;
        case 'Ú': buf[i] = 0xda; break;
        case 'Ù': buf[i] = 0xd9; break;
        case 'Û': buf[i] = 0xdb; break;
        case 'Ç': buf[i] = 0xc7; break;
        case '“': buf[i] = 0x93; break;
        case '”': buf[i] = 0x94; break;
        case '‘': buf[i] = 0x91; break;
        case '’': buf[i] = 0x92; break;
        case '–': buf[i] = 0x96; break;
        case '—': buf[i] = 0x97; break;
        case 'º': buf[i] = 0xba; break;
        case 'ª': buf[i] = 0xaa; break;
        default:  buf[i] = 0x3f;
      }
    }
  }
  return buf;
}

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

function encodeVLQ(num) {
  const bytes = [];
  while (true) {
    let b = num & 0x7f;
    num >>>= 7;
    if (num > 0) {
      b |= 0x80;
      bytes.push(b);
    } else {
      bytes.push(b);
      break;
    }
  }
  return Buffer.from(bytes);
}

function decodeEsenthelString(buffer, offset) {
  const { val: lenVal, bytesRead } = readVLQ(buffer, offset);
  if (lenVal === 0) {
    return { str: '', bytesConsumed: bytesRead, isUnicode: false, charCount: 0 };
  }
  
  const isUnicode = (Math.floor(lenVal / 64) % 2 === 1);
  let charCount = 0;
  if (isUnicode) {
    const Q = Math.floor(lenVal / 128);
    charCount = lenVal - 63 - 64 * Q;
  } else {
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
    charCount
  };
}

function encodeEsenthelString(str, forceUnicode = false) {
  let isUnicode = (forceUnicode === true) || (forceUnicode !== false && /[^\x00-\x7F]/.test(str));
  const charCount = str.length;
  let vlqValue = 0;
  let dataBuf;
  
  if (isUnicode) {
    if (charCount === 0) {
      vlqValue = 0;
      dataBuf = Buffer.alloc(0);
    } else {
      const cMinus1 = charCount - 1;
      const R = cMinus1 & 63;
      const Q = cMinus1 >> 6;
      vlqValue = (Q << 7) | 64 | R;
      dataBuf = Buffer.from(str, 'utf16le');
    }
  } else {
    const R = charCount & 63;
    const Q = charCount >> 6;
    vlqValue = (Q << 7) | R;
    dataBuf = stringToWindows1252(str);
  }
  
  const vlqBuf = encodeVLQ(vlqValue);
  return Buffer.concat([vlqBuf, dataBuf]);
}

// Rodar testes para comprimentos de 0 a 1000
console.log('Iniciando testes de sanidade da codificação...');
let errors = 0;

for (let len = 0; len <= 1000; len++) {
  // Teste ASCII
  const asciiStr = 'a'.repeat(len);
  const asciiEncoded = encodeEsenthelString(asciiStr, false);
  const asciiDecoded = decodeEsenthelString(asciiEncoded, 0);
  
  if (asciiDecoded.str !== asciiStr || asciiDecoded.isUnicode !== false || asciiDecoded.charCount !== len) {
    console.error(`Falha no ASCII para comprimento ${len}!`);
    console.error(`Esperado: len=${len}, isUnicode=false`);
    console.error(`Obtido: len=${asciiDecoded.charCount}, isUnicode=${asciiDecoded.isUnicode}`);
    errors++;
  }
  
  // Teste Unicode
  const unicodeStr = 'á'.repeat(len);
  const unicodeEncoded = encodeEsenthelString(unicodeStr, true);
  const unicodeDecoded = decodeEsenthelString(unicodeEncoded, 0);
  
  if (unicodeDecoded.str !== unicodeStr || unicodeDecoded.isUnicode !== true || unicodeDecoded.charCount !== len) {
    console.error(`Falha no Unicode para comprimento ${len}!`);
    console.error(`Esperado: len=${len}, isUnicode=true`);
    console.error(`Obtido: len=${unicodeDecoded.charCount}, isUnicode=${unicodeDecoded.isUnicode}`);
    errors++;
  }
}

if (errors === 0) {
  console.log('Todos os testes passaram com sucesso! Nenhuma inconsistência encontrada.');
} else {
  console.log(`Encontrados ${errors} erros durante os testes.`);
}
