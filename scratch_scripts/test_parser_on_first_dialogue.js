const fs = require('fs');
const path = require('path');

const pakPath = 'C:\\\\Program Files (x86)\\\\GOG Galaxy\\\\Games\\\\Crossroads Inn Anniversary Edition\\\\Bin\\\\Project - Copia.pak';
const firstOffset = 2889180936; // Offset de Martyn (Dialogue0)

if (!fs.existsSync(pakPath)) {
  console.log('Project - Copia.pak não encontrado!');
  process.exit(1);
}

// Ler 15000 bytes a partir do offset
const readSize = 15000;
const fd = fs.openSync(pakPath, 'r');
const buf = Buffer.alloc(readSize);
fs.readSync(fd, buf, 0, readSize, firstOffset);
fs.closeSync(fd);

// Funções do Parser Esenthel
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
    charCount = lenVal;
  }
  
  // Limitação de sanidade
  if (charCount < 0 || charCount > 4000) {
    throw new Error(`Sanity check failed: charCount = ${charCount}`);
  }
  
  const byteLength = isUnicode ? charCount * 2 : charCount;
  const strStart = offset + bytesRead;
  if (strStart + byteLength > buffer.length) {
    throw new Error('Out of bounds reading string');
  }
  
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

// Encontrar todas as chaves no buffer
const searchKeys = ['chinese', 'french', 'german', 'polish', 'russian', 'spanish'];
const matchedItems = [];

for (let i = 0; i < buf.length - 20; i++) {
  // 1. Verificar chaves de diálogo DialogueX
  if (buf[i] === 9) {
    const slice = buf.slice(i + 1, i + 1 + 9).toString('ascii');
    if (/^Dialogue\d$/.test(slice)) {
      matchedItems.push({
        type: 'dialogue_key',
        keyName: slice,
        offsetKey: i
      });
    }
  }
  
  // 2. Verificar chaves de idioma
  searchKeys.forEach(lang => {
    const len = lang.length;
    if (buf[i] === len) {
      const slice = buf.slice(i + 1, i + 1 + len).toString('ascii');
      if (slice === lang) {
        matchedItems.push({
          type: 'lang_key',
          keyName: slice,
          offsetKey: i
        });
      }
    }
  });
}

// Ordenar as ocorrências encontradas por offset no buffer
matchedItems.sort((a, b) => a.offsetKey - b.offsetKey);

console.log(`Encontradas inicialmente ${matchedItems.length} chaves no buffer.`);

const validItems = [];

// Para cada chave encontrada, tentamos ler o valor de forma segura
matchedItems.forEach(item => {
  const startValueOffset = item.offsetKey + 1 + item.keyName.length;
  try {
    const decoded = decodeEsenthelString(buf, startValueOffset);
    
    item.value = decoded.str;
    item.isUnicode = decoded.isUnicode;
    item.charCount = decoded.charCount;
    item.vlqValue = decoded.vlqValue;
    item.vlqBytes = decoded.vlqBytes;
    item.bytesConsumed = decoded.bytesConsumed;
    item.offsetValue = startValueOffset;
    validItems.push(item);
  } catch (e) {
    // Ignora falsos positivos
    // console.log(`Ignorada chave falsa/fora dos limites: "${item.keyName}" no offset ${item.offsetKey} | Erro: ${e.message}`);
  }
});

console.log(`Chaves válidas filtradas: ${validItems.length}`);

// Imprimir informações detalhadas das primeiras chaves e valores válidos
console.log('\n--- Detalhes das chaves/valores válidos ---');
validItems.forEach((item, idx) => {
  console.log(`Item #${idx}: [Type: ${item.type}] Key: "${item.keyName}" (Offset no buffer: ${item.offsetKey})`);
  console.log(`         Value: "${item.value.replace(/\r?\n/g, '\\n').substring(0, 80)}${item.value.length > 80 ? '...' : ''}"`);
  console.log(`         Unicode: ${item.isUnicode} | Chars: ${item.charCount} | VLQ: ${item.vlqValue} | BytesConsumed: ${item.bytesConsumed}`);
});
