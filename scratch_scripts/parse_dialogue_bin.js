const fs = require('fs');

const buf = fs.readFileSync('dialogue_chunk.bin');

// Queremos achar "Dialogue0" no buffer. Como lemos targetOffset - 500, o Dialogue0 deve estar em torno do offset 500.
const pattern = Buffer.from('Dialogue0', 'ascii');
const diag0Idx = buf.indexOf(pattern);

console.log(`Found Dialogue0 at buffer index: ${diag0Idx}`);

// Vamos imprimir os bytes a partir de diag0Idx
console.log('\n=== Bytes starting from Dialogue0 ===');
const slice = buf.slice(diag0Idx, diag0Idx + 2000);

// Função para ler VLQ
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

// Função para ler String da Esenthel Engine
function readEsenthelString(buffer, offset) {
  const { val: lenVal, bytesRead } = readVLQ(buffer, offset);
  let str = '';
  let isUnicode = false;
  let charCount = 0;
  let bytesConsumed = bytesRead;
  
  // Como sabemos se é unicode?
  // Se lenVal >= 63, ou usando a fórmula
  // Vamos analisar os bytes. Se for Unicode, cada caractere tem 2 bytes.
  // Esenthel strings:
  // Se lenVal === 0, string vazia.
  if (lenVal === 0) {
    return { str: '', bytesConsumed, isUnicode: false, charCount: 0 };
  }
  
  // Vamos adivinhar se é Unicode observando se o comprimento do caractere corresponde
  // Na engine Esenthel, o bit de sinalização de unicode é embutido no lenVal.
  // Se lenVal tem o bit 63?
  // Se lenVal >= 63, pode ser Unicode. A fórmula de decodificação de CharacterCount para Unicode:
  // VLQ = CharacterCount + 63 + 64 * Math.floor(CharacterCount / 64)
  // Então se lenVal >= 63:
  // Vamos tentar decodificar como Unicode. Se decodificarmos, a quantidade de caracteres é:
  // CharacterCount.
  // O número de bytes de dados de string será 2 * CharacterCount.
  // Se lenVal < 63 (ou se não for unicode), a string é ASCII de 8 bits:
  // CharacterCount = lenVal.
  // O número de bytes de dados de string será CharacterCount.
  
  // Deixe-me deduzir o CharacterCount:
  if (lenVal >= 63) {
    // É Unicode!
    // Queremos encontrar CharacterCount tal que:
    // lenVal = CharacterCount + 63 + 64 * Math.floor(CharacterCount / 64)
    // Vamos fazer uma busca simples por CharacterCount:
    let charCountEst = -1;
    for (let c = 0; c <= lenVal; c++) {
      const expectedVlq = c + 63 + 64 * Math.floor(c / 64);
      if (expectedVlq === lenVal) {
        charCountEst = c;
        break;
      }
    }
    
    if (charCountEst !== -1) {
      charCount = charCountEst;
      isUnicode = true;
      const strBytes = charCount * 2;
      const strBuf = buffer.slice(offset + bytesConsumed, offset + bytesConsumed + strBytes);
      str = strBuf.toString('utf16le');
      bytesConsumed += strBytes;
    } else {
      // Fallback para ASCII se a fórmula não bater
      charCount = lenVal;
      isUnicode = false;
      str = buffer.slice(offset + bytesConsumed, offset + bytesConsumed + charCount).toString('utf8');
      bytesConsumed += charCount;
    }
  } else {
    // É ASCII!
    charCount = lenVal;
    isUnicode = false;
    str = buffer.slice(offset + bytesConsumed, offset + bytesConsumed + charCount).toString('utf8');
    bytesConsumed += charCount;
  }
  
  return { str, bytesConsumed, isUnicode, charCount };
}

let currOffset = diag0Idx;
for (let i = 0; i < 40; i++) {
  if (currOffset >= buf.length) break;
  
  // Vamos ler a string (que pode ser uma chave como Dialogue0 ou spanish, ou o próprio texto)
  const relOff = currOffset - diag0Idx;
  const startByte = buf[currOffset];
  const { str, bytesConsumed, isUnicode, charCount } = readEsenthelString(buf, currOffset);
  
  console.log(`[RelOff: ${relOff.toString().padStart(4)}] String: "${str.replace(/\r?\n/g, '\\n')}" | CharCount: ${charCount} | Unicode: ${isUnicode} | BytesConsumed: ${bytesConsumed} | StartHex: ${buf.slice(currOffset, currOffset + 4).toString('hex')}`);
  
  currOffset += bytesConsumed;
}
